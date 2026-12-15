import Provider, { type KoaContextWithOIDC } from 'oidc-provider';
import type { FastifyBaseLogger } from 'fastify';
import { config } from '../config.js';
import { PgAdapter } from './adapter.js';
import { query } from '../db/database.js';

function oidcLogFields(ctx: KoaContextWithOIDC) {
  const params = ctx.oidc.params ?? {};
  const getString = (key: string) => {
    const value = params[key];
    return typeof value === 'string' ? value : undefined;
  };

  return {
    path: ctx.path,
    method: ctx.method,
    clientId: ctx.oidc.client?.clientId ?? getString('client_id'),
    grantType: getString('grant_type'),
    redirectUri: getString('redirect_uri'),
    authorizationCodeProvided: Boolean(getString('code')),
    codeVerifierProvided: Boolean(getString('code_verifier')),
  };
}

export async function createOidcProvider(logger: FastifyBaseLogger) {
  const signing = await query<{public_jwk:object;private_jwk:object;active:boolean}>(
    `SELECT public_jwk,private_jwk,active FROM auth_iam.signing_keys ORDER BY created_at DESC`
  );
  const activeKey = signing.rows.find((row) => row.active);
  if (!activeKey) {
    throw new Error('No active signing key. Run npm run keys:generate before starting the OIDC provider.');
  }

  // The installed oidc-provider major version has stricter typings than the
  // runtime options used by this adapter. Keep the provider boundary isolated
  // here so the rest of the service remains strongly typed.
  const provider = new Provider(config.AUTH_ISSUER, {
    adapter: (name: string) => new PgAdapter(name),
    routes: { authorization: '/oauth/auth', token: '/oauth/token', userinfo: '/oauth/me', jwks: '/jwks', revocation: '/oauth/revocation', introspection: '/oauth/introspection', end_session: '/oauth/logout' },
    // Publish retained public keys so tokens signed before rotation remain verifiable.
    jwks: { keys: signing.rows.map((row) => row.active ? row.private_jwk : row.public_jwk) },
    // Client records are loaded lazily by PgAdapter.find('Client', client_id).
    clients: [],
    findAccount: async (_ctx: any, sub: string) => {
      const r = await query<{user_id:string;email_normalized:string|null;display_name:string|null;email_verified_at:Date|null}>(
        `SELECT user_id,email_normalized,display_name,email_verified_at FROM auth_iam.users
         WHERE user_id=$1 AND status='active'`, [sub]
      );
      const u = r.rows[0];
      if (!u) return undefined;
      return {
        accountId: u.user_id,
        async claims() {
          return { sub: u.user_id, email: u.email_normalized ?? undefined,
            email_verified: !!u.email_verified_at, name: u.display_name ?? undefined };
        }
      };
    },
    interactions: {
      url: (_ctx: any, interaction: any) => `${config.OIDC_INTERACTION_URL}/${interaction.uid}`
    },
    features: {
      devInteractions: { enabled: false },
      clientCredentials: { enabled: true },
      introspection: { enabled: true },
      revocation: { enabled: true },
      rpInitiatedLogout: { enabled: true },
      resourceIndicators: { enabled: false },
      deviceFlow: { enabled: false },
      ciba: { enabled: false },
      registration: { enabled: false }
    },
    claims: {
      openid: ['sub'],
      profile: ['name'],
      email: ['email','email_verified']
    },
    pkce: { required: () => true, methods: ['S256'] },
    ttl: {
      AccessToken: 10 * 60,
      IdToken: 10 * 60,
      RefreshToken: 30 * 24 * 60 * 60,
      AuthorizationCode: 60,
      // The login page must complete this interaction before it expires.
      // Keeping it short limits abandoned authorization requests in storage.
      Interaction: 10 * 60,
      // The provider session backs SSO between authorization requests.
      Session: 14 * 24 * 60 * 60
    },
    formats: { AccessToken: 'jwt' },
    async extraTokenClaims(_ctx: any, token: any) {
      const clientId = (token as unknown as {clientId?:string}).clientId;
      if (!clientId) return {};
      const r = await query<{application_id:string;tenant_id:string|null}>(
        `SELECT application_id,tenant_id FROM auth_iam.oauth_clients
         WHERE client_id=$1 AND status='active'`,[clientId]
      );
      const client = r.rows[0];
      return client ? { app_id: client.application_id, ...(client.tenant_id ? { tenant_id: client.tenant_id } : {}) } : {};
    },
    rotateRefreshToken: async (_ctx: any, token: any) => token.grantId !== undefined,
    cookies: { keys: [config.AUTH_COOKIE_SECRET] }
  } as any);

  provider.on('authorization.error', (ctx, error) => {
    logger.warn({
      stage: 'oidc.authorization.failed',
      ...oidcLogFields(ctx),
      error: error.error,
      errorDescription: error.error_description,
      statusCode: error.statusCode,
    }, 'OIDC authorization failed');
  });
  provider.on('authorization.success', (ctx) => {
    logger.debug({
      stage: 'oidc.authorization.succeeded',
      ...oidcLogFields(ctx),
    }, 'OIDC authorization succeeded');
  });
  provider.on('grant.error', (ctx, error) => {
    logger.warn({
      stage: 'oidc.token_exchange.failed',
      ...oidcLogFields(ctx),
      error: error.error,
      errorDescription: error.error_description,
      statusCode: error.statusCode,
    }, 'OIDC token exchange failed');
  });
  provider.on('grant.success', (ctx) => {
    logger.debug({
      stage: 'oidc.token_exchange.succeeded',
      ...oidcLogFields(ctx),
    }, 'OIDC token exchange succeeded');
  });
  provider.on('server_error', (ctx, error) => {
    logger.error({
      stage: 'oidc.server_error',
      ...oidcLogFields(ctx),
      errorName: error.name,
      errorMessage: error.message,
    }, 'OIDC provider internal error');
  });

  return provider;
}
