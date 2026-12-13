import Fastify from 'fastify';
import { readFile } from 'node:fs/promises';
import middie from '@fastify/middie';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import { config } from './config.js';
import { pool, query } from './db/pool.js';
import { TenantService } from './tenants/tenant.service.js';
import { PasswordService } from './auth/password.service.js';
import { MfaService } from './auth/mfa.service.js';
import { createOidcProvider } from './oidc/provider.js';
import { registerAdminRoutes } from './routes/admin.routes.js';
import { CredentialsTokenService } from './auth/credentials-token.service.js';

const app = Fastify({ logger: true, trustProxy: false, bodyLimit: 1024 * 1024 });
app.setErrorHandler((error: unknown, req, reply) => {
  const requestError = error as Error & { statusCode?: number };
  const statusCode = Number(requestError.statusCode ?? 500);
  if (statusCode >= 500) req.log.error({ err: error }, 'Request failed');
  reply.code(statusCode).send({ statusCode, error: statusCode >= 500 ? 'Internal Server Error' : requestError.name, message: statusCode >= 500 ? 'The request could not be completed' : requestError.message });
});
await app.register(sensible);
await app.register(helmet, { contentSecurityPolicy: false });
await app.register(cookie, { secret: config.AUTH_COOKIE_SECRET });
await app.register(cors, { origin: false, credentials: true });
await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
await app.register(middie);

await registerAdminRoutes(app);
let oidcProvider: any;

const tenants = new TenantService();
const passwords = new PasswordService();
const mfa = new MfaService();
const credentialsTokens = new CredentialsTokenService();

function assertSameOrigin(req: import('fastify').FastifyRequest) {
  const origin = req.headers.origin;
  if (!origin) {
    if (config.NODE_ENV === 'production') throw app.httpErrors.forbidden('Origin header required');
    return;
  }
  let valid = false;
  try { valid = new URL(origin).origin === new URL(config.AUTH_ISSUER).origin; } catch { /* invalid origin */ }
  if (!valid) throw app.httpErrors.forbidden('Cross-origin interaction request rejected');
}

app.get('/health', async () => ({ status: 'ok' }));

// Compatibility exchange for the current CRM/Flutter login during the OIDC migration.
app.post('/v1/auth/credentials', async (req) => credentialsTokens.issue(req.body, req.ip));

// Self-service TOTP enrollment is always bound to the authenticated global identity.
app.post('/v1/me/mfa/totp/enroll', async (req) => {
  assertSameOrigin(req);
  const { verifyAccessToken } = await import('./security/access-token.js');
  const principal = await verifyAccessToken(req.headers.authorization);
  const identity = await query<{email_normalized:string}>(`SELECT email_normalized FROM auth_iam.users WHERE user_id=$1 AND status='active'`,[principal.userId]);
  if (!identity.rows[0]?.email_normalized) throw app.httpErrors.badRequest('An active email address is required for TOTP setup');
  // Production should require recent re-authentication before enrolling a new factor.
  const setup = await mfa.beginTotp(principal.userId,identity.rows[0].email_normalized);
  return { qrDataUrl: setup.qrDataUrl, secret: setup.secret, issuer: 'SaaS Identity' };
});

app.post('/v1/me/mfa/totp/confirm', async (req) => {
  assertSameOrigin(req);
  const { verifyAccessToken } = await import('./security/access-token.js');
  const principal = await verifyAccessToken(req.headers.authorization);
  const body = req.body as { token: string };
  if (!/^\d{6,8}$/.test(body.token ?? '')) throw app.httpErrors.badRequest('Enter a valid authenticator code');
  await mfa.verifyTotp(principal.userId,body.token);
  return { status: 'enabled' };
});

app.get('/v1/discovery/domain/:hostname', async (req) => {
  const { hostname } = req.params as { hostname: string };
  return tenants.resolveDomain(hostname);
});

// Platform operations are protected by global platform IAM permissions.
async function requirePlatformPermission(permission: string, req: import('fastify').FastifyRequest) {
  const { verifyAccessToken } = await import('./security/access-token.js');
  const { PlatformAdminService } = await import('./platform/platform-admin.service.js');
  const principal = await verifyAccessToken(req.headers.authorization);
  if (!await new PlatformAdminService().hasPermission(principal.userId, permission)) {
    throw app.httpErrors.forbidden('Platform permission denied');
  }
}

app.post('/v1/platform/applications', {
  preHandler: async (req) => requirePlatformPermission('platform.applications.manage', req)
}, async (req, reply) => {
  const body = req.body as { code: string; name: string; baseDomain?: string };
  const created = await tenants.createApplication(body);
  return reply.code(201).send(created);
});

app.post('/v1/platform/applications/:applicationId/tenants', {
  preHandler: async (req) => requirePlatformPermission('platform.tenants.manage', req)
}, async (req, reply) => {
  const { applicationId } = req.params as { applicationId: string };
  const body = req.body as { code: string; name: string; slug: string; hostname?: string };
  const created = await tenants.createTenant(applicationId, body);
  return reply.code(201).send(created);
});

app.post('/v1/platform/tenants/:tenantId/oauth-client', {
  preHandler: async (req) => requirePlatformPermission('platform.oauth_clients.manage', req)
}, async (req, reply) => {
  const { tenantId } = req.params as { tenantId: string };
  const body = req.body as { applicationId: string; name: string; redirectUris: string[]; postLogoutRedirectUris?: string[] };
  const clients = await tenants.createTenantClients(tenantId, body.applicationId, body);
  oidcProvider?.Client?.cacheClear?.();
  return reply.code(201).send(clients); // confidential secret returned once only
});

// Mount the OIDC middleware only on protocol paths. A global `app.use()` here
// would let oidc-provider answer every unrelated Fastify route with its own
// 404, including `/health`, `/demo`, and tenant discovery.
oidcProvider = await createOidcProvider();
const oidcMiddleware = oidcProvider.callback();
app.use((req: any, res: any, next: any) => {
  const path = String(req.url ?? '').split('?')[0] ?? '';
  if (path.startsWith('/oauth/') || path === '/jwks' || path.startsWith('/.well-known/')) {
    return oidcMiddleware(req, res, next);
  }
  return next();
});

app.get('/v1/demo/config', async () => {
  const r = await query<{application_id:string;tenant_id:string;tenant_name:string;client_id:string}>(`
    SELECT a.application_id,t.tenant_id,t.tenant_name,c.client_id
    FROM auth_iam.application a
    JOIN auth_iam.tenant t USING(application_id)
    JOIN auth_iam.oauth_clients c USING(application_id,tenant_id)
    WHERE a.application_code='school-app' AND t.tenant_slug='demo-school'
      AND c.client_kind='public' AND c.status='active'
    LIMIT 1
  `);
  const row = r.rows[0];
  if (!row) throw app.httpErrors.notFound('Demo tenant is not seeded. Run npm run db:seed-demo.');
  return { ...row, redirectUri: `${config.AUTH_ISSUER.replace(/\/$/,'')}/demo/callback` };
});

const demoPage = new URL('../examples/web-demo/index.html', import.meta.url);
const loginPage = new URL('../examples/web-demo/login.html', import.meta.url);

// Resolve demo assets relative to the service module so both `tsx src/server.ts`
// from the repository root and `node dist/server.js` in Docker work identically.
app.get('/demo', async (_req, reply) => reply.type('text/html; charset=utf-8').send(await readFile(demoPage, 'utf8')));
app.get('/demo/callback', async (_req, reply) => reply.type('text/html; charset=utf-8').send(await readFile(demoPage, 'utf8')));

// The browser receives the interaction page, never the provider's session data.
app.get('/interaction/:uid', async (_req, reply) =>
  reply.header('Cache-Control','no-store').type('text/html; charset=utf-8').send(await readFile(loginPage, 'utf8')));

app.get('/v1/interaction/:uid', async (req, reply) => {
  const { uid } = req.params as { uid: string };
  const details = await oidcProvider.interactionDetails(req.raw, reply.raw);
  if (details.uid !== uid) throw app.httpErrors.badRequest('Invalid interaction');
  const host = String(req.headers.host ?? '').split(':')[0] ?? '';
  let tenantName = 'Your workspace';
  try { const tenant = await tenants.resolveDomain(host); tenantName = tenant.tenant_name; } catch { /* generic label */ }
  const c = await query<{client_name:string}>(`SELECT client_name FROM auth_iam.oauth_clients WHERE client_id=$1`,[String(details.params.client_id ?? '')]);
  reply.header('Cache-Control','no-store');
  return { uid, prompt: details.prompt.name, requestedScopes: String(details.params.scope ?? '').split(' ').filter(Boolean),
    tenantName, clientName: c.rows[0]?.client_name ?? 'Application' };
});

async function assertInteractionMembership(userId: string, hostname: string, clientId: string) {
  const tenant = await tenants.resolveDomain(hostname);
  const client = await query<{application_id:string;tenant_id:string|null}>(
    `SELECT application_id,tenant_id FROM auth_iam.oauth_clients WHERE client_id=$1 AND status='active'`,[clientId]
  );
  if (!client.rows[0] || client.rows[0].application_id !== tenant.application_id || client.rows[0].tenant_id !== tenant.tenant_id) {
    throw app.httpErrors.forbidden('This OAuth client is not registered for the selected workspace');
  }
  const membership = await query(`
    SELECT 1 FROM iam.tenant_membership
    WHERE auth_user_id=$1 AND application_id=$2 AND tenant_id=$3 AND status='active'
  `, [userId,tenant.application_id,tenant.tenant_id]);
  if (!membership.rowCount) throw app.httpErrors.forbidden('No active membership for this workspace');
  return tenant;
}

app.post('/interaction/:uid/login', { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }, async (req, reply) => {
  assertSameOrigin(req);
  const { uid } = req.params as { uid: string };
  const body = req.body as { email: string; password: string; hostname: string };
  const details = await oidcProvider.interactionDetails(req.raw, reply.raw);
  if (details.uid !== uid || details.prompt.name !== 'login') throw app.httpErrors.badRequest('Invalid login interaction');
  const identity = await passwords.verify(body.email, body.password, req.ip);
  if (await mfa.isRequired(identity.userId)) {
    await query(`INSERT INTO auth_iam.pending_mfa_challenges(interaction_uid,user_id,expires_at) VALUES($1,$2,now()+interval '5 minutes') ON CONFLICT(interaction_uid) DO UPDATE SET user_id=EXCLUDED.user_id,expires_at=EXCLUDED.expires_at`,[uid,identity.userId]);
    return { status: 'mfa_required' };
  }
  await assertInteractionMembership(identity.userId, body.hostname, String(details.params.client_id ?? ''));
  const redirectTo = await oidcProvider.interactionResult(req.raw, reply.raw,
    { login: { accountId: identity.userId } }, { mergeWithLastSubmission: false });
  return { status: 'continue', redirectTo };
});

app.post('/interaction/:uid/mfa', { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }, async (req, reply) => {
  assertSameOrigin(req);
  const { uid } = req.params as { uid: string };
  const body = req.body as { token: string; hostname: string };
  const details = await oidcProvider.interactionDetails(req.raw, reply.raw);
  if (details.uid !== uid || details.prompt.name !== 'login') throw app.httpErrors.badRequest('Invalid login interaction');
  const pending = await query<{user_id:string}>(`SELECT user_id FROM auth_iam.pending_mfa_challenges WHERE interaction_uid=$1 AND expires_at>now()`,[uid]);
  const userId = pending.rows[0]?.user_id;
  if (!userId) throw app.httpErrors.badRequest('MFA challenge expired; restart sign in');
  if (!/^\d{6,8}$/.test(body.token ?? '')) throw app.httpErrors.badRequest('Enter a valid authenticator code');
  await mfa.verifyLogin(userId, body.token);
  await assertInteractionMembership(userId, body.hostname, String(details.params.client_id ?? ''));
  await query(`DELETE FROM auth_iam.pending_mfa_challenges WHERE interaction_uid=$1`,[uid]);
  const redirectTo = await oidcProvider.interactionResult(req.raw, reply.raw,
    { login: { accountId: userId } }, { mergeWithLastSubmission: false });
  return { status: 'continue', redirectTo };
});

app.post('/interaction/:uid/consent', async (req, reply) => {
  assertSameOrigin(req);
  const { uid } = req.params as { uid: string };
  const details = await oidcProvider.interactionDetails(req.raw, reply.raw);
  if (details.uid !== uid || details.prompt.name !== 'consent') throw app.httpErrors.badRequest('Consent is not pending');
  await assertInteractionMembership(String(details.session?.accountId ?? ''), String(req.headers.host ?? '').split(':')[0] ?? '', String(details.params.client_id ?? ''));
  let grantId = details.grantId;
  const grant = grantId
    ? await oidcProvider.Grant.find(grantId)
    : new oidcProvider.Grant({ accountId: String(details.session?.accountId ?? ''), clientId: details.params.client_id });
  if (details.prompt.details.missingOIDCScope?.length) grant.addOIDCScope(details.prompt.details.missingOIDCScope.join(' '));
  if (details.prompt.details.missingOIDCClaims?.length) grant.addOIDCClaims(details.prompt.details.missingOIDCClaims);
  if (details.prompt.details.missingResourceScopes) {
    for (const [resource, scopes] of Object.entries(details.prompt.details.missingResourceScopes)) grant.addResourceScope(resource, (scopes as string[]).join(' '));
  }
  grantId = await grant.save();
  const redirectTo = await oidcProvider.interactionResult(req.raw, reply.raw, { consent: { grantId } }, { mergeWithLastSubmission: true });
  return { status: 'continue', redirectTo };
});

app.addHook('onClose', async () => { await pool.end(); });

await app.listen({ host: config.HOST, port: config.PORT });
