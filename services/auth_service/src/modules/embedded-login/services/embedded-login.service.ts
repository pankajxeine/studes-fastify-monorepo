import { randomBytes } from 'node:crypto';
import type { FastifyBaseLogger } from 'fastify';
import { query } from '../../../db/database.js';
import type { PasswordService } from '../../../auth/password.service.js';
import type { MfaService } from '../../../auth/mfa.service.js';

export type OidcProviderLike = any;

export interface StartEmbeddedLoginInput {
  clientId: string;
  redirectUri: string;
  scope: string;
  responseType?: 'code';
  state: string;
  nonce: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  tenant?: string;
}

interface EmbeddedLoginTransaction extends Omit<StartEmbeddedLoginInput, 'tenant'> {
  tenantId: string;
  userId?: string;
}

export class EmbeddedLoginService {
  constructor(
    private readonly provider: OidcProviderLike,
    private readonly passwords: PasswordService,
    private readonly mfa: MfaService,
  ) {}

  async start(input: StartEmbeddedLoginInput, logger: FastifyBaseLogger) {
    this.validateStart(input);
    const clientResult = await query<{
      application_id: string; tenant_id: string | null; redirect_uris: string[];
      client_kind: string; status: string;
    }>(`SELECT application_id,tenant_id,redirect_uris,client_kind,status
        FROM auth_iam.oauth_clients WHERE client_id=$1`, [input.clientId]);
    const client = clientResult.rows[0];
    if (!client || client.status !== 'active' || client.client_kind !== 'public' || !client.tenant_id) {
      throw Object.assign(new Error('Invalid public OAuth client'), { statusCode: 400 });
    }
    if (!client.redirect_uris.includes(input.redirectUri)) {
      throw Object.assign(new Error('OAuth redirect URI is not registered'), { statusCode: 400 });
    }

    // Accept a tenant UUID or tenant slug from the Flutter tenant hint. The
    // client registration remains authoritative for the actual tenant.
    if (input.tenant) {
      const tenant = await query<{ tenant_id: string }>(
        `SELECT tenant_id FROM auth_iam.tenant
         WHERE application_id=$2 AND (tenant_id::text=$1 OR tenant_slug=$1) LIMIT 1`, [input.tenant, client.application_id]);
      if (!tenant.rows[0] || tenant.rows[0].tenant_id !== client.tenant_id) {
        throw Object.assign(new Error('OAuth client does not belong to the selected tenant'), { statusCode: 400 });
      }
    }

    const transactionId = randomBytes(32).toString('base64url');
    const payload: EmbeddedLoginTransaction = {
      clientId: input.clientId,
      redirectUri: input.redirectUri,
      scope: [...new Set(input.scope.split(' ').filter(Boolean))].join(' '),
      state: input.state,
      nonce: input.nonce,
      codeChallenge: input.codeChallenge,
      codeChallengeMethod: 'S256',
      tenantId: client.tenant_id,
    };
    await query(`INSERT INTO auth_iam.oidc_artifacts
      (artifact_id,model_name,payload,expires_at,uid)
      VALUES($1,'EmbeddedLogin',$2,now()+interval '10 minutes',$1)`,
    [transactionId, JSON.stringify(payload)]);
    logger.info({ stage: 'embedded_login.started', clientId: input.clientId, tenantId: client.tenant_id }, 'Embedded login transaction created');
    return { interaction_id: transactionId, expires_in: 600, transactionId, expiresIn: 600 };
  }

  async authenticate(transactionId: string, username: string, password: string, ip: string, logger: FastifyBaseLogger) {
    const transaction = await this.readTransaction(transactionId);
    if (!username || !password) throw Object.assign(new Error('Username and password are required'), { statusCode: 400 });
    const identity = await this.passwords.verify(username, password, ip);
    await this.assertMembership(identity.userId, transaction.tenantId);
    if (await this.mfa.isRequired(identity.userId)) {
      transaction.userId = identity.userId;
      await this.updateTransaction(transactionId, transaction);
      logger.info({ stage: 'embedded_login.mfa_required', tenantId: transaction.tenantId }, 'MFA required');
      return { status: 'mfa_required' as const };
    }
    const redirectUri = await this.issueAuthorizationCode(transactionId, transaction, identity.userId, logger);
    return { status: 'authorized' as const, redirect_uri: redirectUri, redirectUri };
  }

  async verifyMfa(transactionId: string, code: string, logger: FastifyBaseLogger) {
    const transaction = await this.readTransaction(transactionId);
    if (!transaction.userId) throw Object.assign(new Error('No pending MFA challenge'), { statusCode: 400 });
    if (!/^\d{6,8}$/.test(code ?? '')) throw Object.assign(new Error('Enter a valid authenticator code'), { statusCode: 400 });
    await this.mfa.verifyLogin(transaction.userId, code);
    await this.assertMembership(transaction.userId, transaction.tenantId);
    const redirectUri = await this.issueAuthorizationCode(transactionId, transaction, transaction.userId, logger);
    return { status: 'authorized' as const, redirect_uri: redirectUri, redirectUri };
  }

  private validateStart(input: StartEmbeddedLoginInput) {
    if (!input.clientId || !input.redirectUri || !input.scope || !input.state || !input.nonce || !input.codeChallenge) {
      throw Object.assign(new Error('Incomplete embedded OAuth transaction'), { statusCode: 400 });
    }
    if (input.responseType && input.responseType !== 'code') {
      throw Object.assign(new Error('Only authorization_code response is supported'), { statusCode: 400 });
    }
    if (input.state.length < 16 || input.state.length > 512 || input.nonce.length < 16 || input.nonce.length > 512) {
      throw Object.assign(new Error('Invalid OAuth state or nonce'), { statusCode: 400 });
    }
    if (input.codeChallengeMethod !== 'S256' || input.codeChallenge.length < 43 || input.codeChallenge.length > 128) {
      throw Object.assign(new Error('S256 PKCE is required'), { statusCode: 400 });
    }
    const scopes = new Set(input.scope.split(' ').filter(Boolean));
    const allowed = new Set(['openid', 'profile', 'email', 'offline_access']);
    if (!scopes.has('openid') || [...scopes].some((scope) => !allowed.has(scope))) {
      throw Object.assign(new Error('Unsupported OAuth scope'), { statusCode: 400 });
    }
  }

  private async readTransaction(id: string): Promise<EmbeddedLoginTransaction> {
    const result = await query<{ payload: EmbeddedLoginTransaction; expires_at: Date | null }>(
      `SELECT payload,expires_at FROM auth_iam.oidc_artifacts
       WHERE artifact_id=$1 AND model_name='EmbeddedLogin'`, [id]);
    const row = result.rows[0];
    if (!row || (row.expires_at && row.expires_at.getTime() <= Date.now())) {
      throw Object.assign(new Error('Embedded login transaction expired. Start again.'), { statusCode: 400 });
    }
    return row.payload;
  }

  private async updateTransaction(id: string, payload: EmbeddedLoginTransaction) {
    await query(`UPDATE auth_iam.oidc_artifacts SET payload=$2
      WHERE artifact_id=$1 AND model_name='EmbeddedLogin'`, [id, JSON.stringify(payload)]);
  }

  private async assertMembership(userId: string, tenantId: string) {
    const membership = await query(`SELECT 1 FROM iam.tenant_membership
      WHERE auth_user_id=$1
        AND application_id=(SELECT application_id FROM auth_iam.tenant WHERE tenant_id=$2)
        AND tenant_id=$2 AND status='active'`, [userId, tenantId]);
    if (!membership.rowCount) throw Object.assign(new Error('No active membership for this workspace'), { statusCode: 403 });
  }

  private async issueAuthorizationCode(id: string, input: EmbeddedLoginTransaction, userId: string, logger: FastifyBaseLogger) {
    const client = await this.provider.Client.find(input.clientId);
    if (!client) throw Object.assign(new Error('OAuth client is no longer active'), { statusCode: 400 });
    const grant = new this.provider.Grant({ accountId: userId, clientId: input.clientId });
    grant.addOIDCScope(input.scope);
    const grantId = await grant.save();
    const authorizationCode = new this.provider.AuthorizationCode({
      accountId: userId,
      client,
      grantId,
      redirectUri: input.redirectUri,
      scope: input.scope,
      nonce: input.nonce,
      codeChallenge: input.codeChallenge,
      codeChallengeMethod: input.codeChallengeMethod,
    });
    const code = await authorizationCode.save();
    await query(`DELETE FROM auth_iam.oidc_artifacts WHERE artifact_id=$1 AND model_name='EmbeddedLogin'`, [id]);
    const callback = new URL(input.redirectUri);
    callback.searchParams.set('code', code);
    callback.searchParams.set('state', input.state);
    logger.info({ stage: 'embedded_login.authorization_code_issued', clientId: input.clientId }, 'Embedded login authorization code issued');
    return callback.toString();
  }
}
