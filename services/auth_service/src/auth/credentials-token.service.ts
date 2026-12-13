import { SignJWT, importJWK } from 'jose';
import { z } from 'zod';
import { config } from '../config.js';
import { query } from '../db/pool.js';
import { PasswordService } from './password.service.js';
import { TenantService } from '../tenants/tenant.service.js';

const credentialsInput = z.object({
  email: z.string().email().max(320),
  password: z.string().min(1).max(1024),
  clientId: z.string().min(1).max(180),
  hostname: z.string().min(1).max(255)
});

type SigningKey = { key_id: string; alg: string; private_jwk: Record<string, unknown> };

/**
 * First-party credential exchange used by trusted application backends.
 * Browser/mobile clients should prefer Authorization Code + PKCE; this route
 * exists to keep the current CRM login compatible during migration.
 */
export class CredentialsTokenService {
  private readonly passwords = new PasswordService();
  private readonly tenants = new TenantService();

  async issue(rawInput: unknown, ip: string) {
    const input = credentialsInput.parse(rawInput);
    const tenant = await this.tenants.resolveDomain(input.hostname);
    const client = await query<{ application_id: string; tenant_id: string; client_kind: string; status: string }>(
      `SELECT application_id,tenant_id,client_kind,status
       FROM auth_iam.oauth_clients
       WHERE client_id=$1`, [input.clientId]
    );
    const registeredClient = client.rows[0];
    if (!registeredClient || registeredClient.status !== 'active' || registeredClient.client_kind !== 'public' ||
        registeredClient.application_id !== tenant.application_id || registeredClient.tenant_id !== tenant.tenant_id) {
      throw Object.assign(new Error('OAuth client is not registered for this tenant'), { statusCode: 401 });
    }

    const identity = await this.passwords.verify(input.email, input.password, ip);
    const membership = await query(
      `SELECT 1 FROM iam.tenant_membership
       WHERE auth_user_id=$1 AND application_id=$2 AND tenant_id=$3 AND status='active'`,
      [identity.userId, tenant.application_id, tenant.tenant_id]
    );
    if (!membership.rowCount) throw Object.assign(new Error('User is not a member of this tenant'), { statusCode: 403 });

    const user = await query<{ user_id: string; email_normalized: string; display_name: string | null }>(
      `SELECT user_id,email_normalized,display_name FROM auth_iam.users WHERE user_id=$1 AND status='active'`, [identity.userId]
    );
    const signing = await query<SigningKey>(
      `SELECT key_id,alg,private_jwk FROM auth_iam.signing_keys WHERE active=true LIMIT 1`
    );
    const key = signing.rows[0];
    if (!key) throw new Error('No active auth signing key');
    const privateKey = await importJWK(key.private_jwk as any, key.alg);
    const accessToken = await new SignJWT({
      client_id: input.clientId,
      app_id: tenant.application_id,
      tenant_id: tenant.tenant_id,
      scope: 'openid profile email'
    })
      .setProtectedHeader({ alg: key.alg, kid: key.key_id, typ: 'at+jwt' })
      .setIssuer(config.AUTH_ISSUER)
      .setAudience(tenant.application_id)
      .setSubject(identity.userId)
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(privateKey);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 600,
      tenantId: tenant.tenant_id,
      applicationId: tenant.application_id,
      user: { id: user.rows[0]?.user_id ?? identity.userId, email: user.rows[0]?.email_normalized ?? input.email, fullName: user.rows[0]?.display_name ?? undefined }
    };
  }
}
