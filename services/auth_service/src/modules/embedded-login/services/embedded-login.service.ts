
import { randomBytes } from 'node:crypto';
import type { FastifyBaseLogger } from 'fastify';
import { errors } from 'oidc-provider';
import { query } from '../../../db/database.js';
import type { PasswordService } from '../../../auth/password.service.js';
import type { MfaService } from '../../../auth/mfa.service.js';

export type OidcProviderLike = any;

const OIDC_SCOPES = new Set([
  'openid',
  'profile',
  'email',
  'offline_access',
]);

const TRANSACTION_TTL_SECONDS = 10 * 60;

export interface StartEmbeddedLoginInput {
  clientId: string;
  redirectUri: string;
  scope: string;

  // Optional RFC 8707 resource indicator.
  // If omitted, the service resolves one from the database.
  resource?: string;

  responseType?: 'code';
  state: string;
  nonce: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  tenant?: string;
}

interface EmbeddedLoginTransaction {
  clientId: string;
  redirectUri: string;
  scope: string;

  state: string;
  nonce: string;

  codeChallenge: string;
  codeChallengeMethod: 'S256';

  tenantId: string;
  applicationId: string;

  // Persist the database-resolved resource across MFA.
  resourceIdentifier?: string;
  oidcScopes: string[];
  resourceScopes: string[];

  userId?: string;
}

interface OAuthClientRow {
  application_id: string;
  tenant_id: string | null;
  redirect_uris: string[];
  client_kind: string;
  status: string;
}

interface ResourceServerRow {
  resource_server_id: string;
  resource_identifier: string;
  audience: string;
  access_token_ttl: number;
  scopes: string[];
}

interface ResolvedResource {
  resourceServerId: string;
  resourceIdentifier: string;
  audience: string;
  accessTokenTTL: number;
  scopes: string[];
}

export class EmbeddedLoginService {
  constructor(
    private readonly provider: OidcProviderLike,
    private readonly passwords: PasswordService,
    private readonly mfa: MfaService,
  ) { }

  // ---------------------------------------------------------------------------
  // Start login
  // ---------------------------------------------------------------------------

  async start(
    input: StartEmbeddedLoginInput,
    logger: FastifyBaseLogger,
  ) {
    this.validateStart(input);

    const clientResult = await query<OAuthClientRow>(
      `SELECT
         application_id,
         tenant_id,
         redirect_uris,
         client_kind,
         status
       FROM auth_iam.oauth_clients
       WHERE client_id = $1
       LIMIT 1`,
      [input.clientId],
    );

    const client = clientResult.rows[0];

    if (
      !client ||
      client.status !== 'active' ||
      client.client_kind !== 'public' ||
      !client.tenant_id
    ) {
      throw this.httpError('Invalid public OAuth client', 400);
    }

    if (!client.redirect_uris.includes(input.redirectUri)) {
      throw this.httpError(
        'OAuth redirect URI is not registered',
        400,
      );
    }

    await this.validateTenantHint(
      input.tenant,
      client.application_id,
      client.tenant_id,
    );

    const requestedScopes = this.normalizeScopes(input.scope);

    const oidcScopes = requestedScopes.filter(
      (scope) => OIDC_SCOPES.has(scope),
    );

    const resourceScopes = requestedScopes.filter(
      (scope) => !OIDC_SCOPES.has(scope),
    );

    if (!oidcScopes.includes('openid')) {
      throw this.httpError('openid scope is required', 400);
    }

    let resolvedResource: ResolvedResource | undefined;

    if (resourceScopes.length > 0 || input.resource) {
      if (resourceScopes.length === 0) {
        throw this.httpError(
          'At least one API resource scope is required when requesting a resource',
          400,
        );
      }

      resolvedResource = await this.resolveResourceServer({
        clientId: input.clientId,
        applicationId: client.application_id,
        tenantId: client.tenant_id,
        requestedResource: input.resource,
        requestedScopes: resourceScopes,
      });
    }

    const transactionId = randomBytes(32).toString('base64url');

    const payload: EmbeddedLoginTransaction = {
      clientId: input.clientId,
      redirectUri: input.redirectUri,
      scope: requestedScopes.join(' '),

      state: input.state,
      nonce: input.nonce,

      codeChallenge: input.codeChallenge,
      codeChallengeMethod: 'S256',

      applicationId: client.application_id,
      tenantId: client.tenant_id,

      resourceIdentifier: resolvedResource?.resourceIdentifier,
      oidcScopes,
      resourceScopes,
    };

    await query(
      `INSERT INTO auth_iam.oidc_artifacts
       (
         artifact_id,
         model_name,
         payload,
         expires_at,
         uid
       )
       VALUES (
         $1,
         'EmbeddedLogin',
         $2,
         now() + interval '10 minutes',
         $1
       )`,
      [transactionId, JSON.stringify(payload)],
    );

    logger.info(
      {
        stage: 'embedded_login.started',
        clientId: input.clientId,
        applicationId: client.application_id,
        tenantId: client.tenant_id,
        resourceIdentifier: resolvedResource?.resourceIdentifier,
        oidcScopes,
        resourceScopes,
      },
      'Embedded login transaction created',
    );

    return {
      interaction_id: transactionId,
      expires_in: TRANSACTION_TTL_SECONDS,
      transactionId,
      expiresIn: TRANSACTION_TTL_SECONDS,
    };
  }

  // ---------------------------------------------------------------------------
  // Authenticate
  // ---------------------------------------------------------------------------

  async authenticate(
    transactionId: string,
    username: string,
    password: string,
    ip: string,
    logger: FastifyBaseLogger,
  ) {
    const transaction = await this.readTransaction(transactionId);

    if (!username || !password) {
      throw this.httpError(
        'Username and password are required',
        400,
      );
    }

    const identity = await this.passwords.verify(
      username,
      password,
      ip,
    );

    await this.assertMembership(
      identity.userId,
      transaction.tenantId,
    );

    if (await this.mfa.isRequired(identity.userId)) {
      transaction.userId = identity.userId;

      await this.updateTransaction(
        transactionId,
        transaction,
      );

      logger.info(
        {
          stage: 'embedded_login.mfa_required',
          tenantId: transaction.tenantId,
        },
        'MFA required',
      );

      return {
        status: 'mfa_required' as const,
      };
    }

    const redirectUri = await this.issueAuthorizationCode(
      transactionId,
      transaction,
      identity.userId,
      logger,
    );

    return {
      status: 'authorized' as const,
      redirect_uri: redirectUri,
      redirectUri,
    };
  }

  // ---------------------------------------------------------------------------
  // Verify MFA
  // ---------------------------------------------------------------------------

  async verifyMfa(
    transactionId: string,
    code: string,
    logger: FastifyBaseLogger,
  ) {
    const transaction = await this.readTransaction(transactionId);

    if (!transaction.userId) {
      throw this.httpError(
        'No pending MFA challenge',
        400,
      );
    }

    if (!/^\d{6,8}$/.test(code ?? '')) {
      throw this.httpError(
        'Enter a valid authenticator code',
        400,
      );
    }

    await this.mfa.verifyLogin(
      transaction.userId,
      code,
    );

    await this.assertMembership(
      transaction.userId,
      transaction.tenantId,
    );

    const redirectUri = await this.issueAuthorizationCode(
      transactionId,
      transaction,
      transaction.userId,
      logger,
    );

    return {
      status: 'authorized' as const,
      redirect_uri: redirectUri,
      redirectUri,
    };
  }

  // ---------------------------------------------------------------------------
  // Resolve Resource Server dynamically
  // ---------------------------------------------------------------------------

  private async resolveResourceServer(input: {
    clientId: string;
    applicationId: string;
    tenantId: string;
    requestedResource?: string;
    requestedScopes: string[];
  }): Promise<ResolvedResource> {
    const result = await query<ResourceServerRow>(
      `SELECT
         rs.resource_server_id,
         rs.resource_identifier,
         rs.audience,
         rs.access_token_ttl,
         COALESCE(
           array_agg(DISTINCT rss.scope_code)
             FILTER (WHERE rss.scope_code IS NOT NULL),
           ARRAY[]::text[]
         ) AS scopes
       FROM auth_iam.resource_servers rs

       INNER JOIN auth_iam.oauth_client_resources ocr
         ON ocr.resource_server_id = rs.resource_server_id
        AND ocr.client_id = $1
        AND ocr.status = 'active'

       LEFT JOIN auth_iam.resource_server_scopes rss
         ON rss.resource_server_id = rs.resource_server_id
        AND rss.status = 'active'

       WHERE rs.application_id = $2
         AND (rs.tenant_id IS NULL OR rs.tenant_id = $3)
         AND rs.status = 'active'
         AND (
           $4::text IS NULL
           OR rs.resource_identifier = $4
         )

       GROUP BY
         rs.resource_server_id,
         rs.resource_identifier,
         rs.audience,
         rs.access_token_ttl`,
      [
        input.clientId,
        input.applicationId,
        input.tenantId,
        input.requestedResource ?? null,
      ],
    );

    const requestedScopes = new Set(input.requestedScopes);

    const eligibleResources = result.rows.filter((resource) =>
      [...requestedScopes].every(
        (scope) => resource.scopes.includes(scope),
      ),
    );

    if (eligibleResources.length === 0) {
      throw this.httpError(
        'No active Resource API is authorized for this OAuth client and requested scopes',
        400,
      );
    }

    if (eligibleResources.length > 1) {
      throw this.httpError(
        'Multiple Resource APIs match the requested scopes. Specify a resource identifier.',
        400,
      );
    }

    if (eligibleResources.length === 0) {
      throw new errors.InvalidTarget(
        'No eligible resource server found for this client and requested scopes',
      );
    }

    if (eligibleResources.length > 1) {
      throw new errors.InvalidTarget(
        'Multiple resource servers match this client and requested scopes. Specify a resource identifier.',
      );
    }

    const resource = eligibleResources[0];

    if (!resource) {
      throw new errors.InvalidTarget('No eligible resource server found');
    }
    this.validateResourceIdentifier(resource.resource_identifier);

    return {
      resourceServerId: resource.resource_server_id,
      resourceIdentifier: resource.resource_identifier,
      audience: resource.audience,
      accessTokenTTL: resource.access_token_ttl,
      scopes: resource.scopes,
    };
  }

  // ---------------------------------------------------------------------------
  // Issue authorization code and resource-aware grant
  // ---------------------------------------------------------------------------

  private async issueAuthorizationCode(
    id: string,
    input: EmbeddedLoginTransaction,
    userId: string,
    logger: FastifyBaseLogger,
  ) {
    const client = await this.provider.Client.find(
      input.clientId,
    );

    if (!client) {
      throw this.httpError(
        'OAuth client is no longer active',
        400,
      );
    }

    // Revalidate the resource authorization at code issuance.
    // This prevents a stale MFA transaction from using a resource
    // mapping that has since been disabled.
    if (input.resourceScopes.length > 0) {
      if (!input.resourceIdentifier) {
        throw new Error(
          'Resource identifier missing from embedded login transaction',
        );
      }

      await this.resolveResourceServer({
        clientId: input.clientId,
        applicationId: input.applicationId,
        tenantId: input.tenantId,
        requestedResource: input.resourceIdentifier,
        requestedScopes: input.resourceScopes,
      });
    }

    const grant = new this.provider.Grant({
      accountId: userId,
      clientId: input.clientId,
    });

    // OIDC scopes are stored separately.
    if (input.oidcScopes.length > 0) {
      grant.addOIDCScope(input.oidcScopes);
    }

    // API scopes must be associated with their Resource Server.
    if (input.resourceScopes.length > 0) {
      grant.addResourceScope(
        input.resourceIdentifier,
        input.resourceScopes,
      );
    }

    const grantId = await grant.save();

    const authorizationCode = new this.provider.AuthorizationCode({
      accountId: userId,
      client,
      grantId,

      redirectUri: input.redirectUri,

      // Keep the original requested scope string on the code.
      scope: input.scope,

      // Resource is persisted on the AuthorizationCode model.
      resource: input.resourceIdentifier
        ? [input.resourceIdentifier]
        : undefined,

      nonce: input.nonce,

      codeChallenge: input.codeChallenge,
      codeChallengeMethod: input.codeChallengeMethod,
    });

    const code = await authorizationCode.save();

    await query(
      `DELETE FROM auth_iam.oidc_artifacts
       WHERE artifact_id = $1
         AND model_name = 'EmbeddedLogin'`,
      [id],
    );

    const callback = new URL(input.redirectUri);

    callback.searchParams.set('code', code);
    callback.searchParams.set('state', input.state);

    logger.info(
      {
        stage: 'embedded_login.authorization_code_issued',
        clientId: input.clientId,
        tenantId: input.tenantId,
        grantId,
        resourceIdentifier: input.resourceIdentifier,
        oidcScopes: input.oidcScopes,
        resourceScopes: input.resourceScopes,
      },
      'Resource-aware authorization code issued',
    );

    return callback.toString();
  }

  // ---------------------------------------------------------------------------
  // Input validation
  // ---------------------------------------------------------------------------

  private validateStart(input: StartEmbeddedLoginInput) {
    if (
      !input.clientId ||
      !input.redirectUri ||
      !input.scope ||
      !input.state ||
      !input.nonce ||
      !input.codeChallenge
    ) {
      throw this.httpError(
        'Incomplete embedded OAuth transaction',
        400,
      );
    }

    if (
      input.responseType &&
      input.responseType !== 'code'
    ) {
      throw this.httpError(
        'Only authorization_code response is supported',
        400,
      );
    }

    if (
      input.state.length < 16 ||
      input.state.length > 512 ||
      input.nonce.length < 16 ||
      input.nonce.length > 512
    ) {
      throw this.httpError(
        'Invalid OAuth state or nonce',
        400,
      );
    }

    if (
      input.codeChallengeMethod !== 'S256' ||
      input.codeChallenge.length < 43 ||
      input.codeChallenge.length > 128
    ) {
      throw this.httpError(
        'S256 PKCE is required',
        400,
      );
    }

    this.normalizeScopes(input.scope);

    if (input.resource) {
      this.validateResourceIdentifier(input.resource);
    }
  }

  private normalizeScopes(scope: string): string[] {
    const scopes = [
      ...new Set(scope.split(/\s+/).filter(Boolean)),
    ];

    if (scopes.length === 0) {
      throw this.httpError('At least one scope is required', 400);
    }

    // Reject invalid OAuth scope characters.
    for (const item of scopes) {
      if (!/^[\x21\x23-\x5B\x5D-\x7E]+$/.test(item)) {
        throw this.httpError(
          `Invalid OAuth scope: ${item}`,
          400,
        );
      }
    }

    return scopes;
  }

  private validateResourceIdentifier(resource: string) {
    let url: URL;

    try {
      url = new URL(resource);
    } catch {
      throw this.httpError(
        'Resource identifier must be an absolute URI',
        400,
      );
    }

    const isLocalHttp =
      url.protocol === 'http:' &&
      (
        url.hostname === 'localhost' ||
        url.hostname === '127.0.0.1' ||
        url.hostname === '[::1]'
      );

    if (url.protocol !== 'https:' && !isLocalHttp) {
      throw this.httpError(
        'Resource identifier must use HTTPS',
        400,
      );
    }

    if (url.username || url.password || url.hash) {
      throw this.httpError(
        'Invalid Resource API identifier',
        400,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Tenant validation
  // ---------------------------------------------------------------------------

  private async validateTenantHint(
    tenantHint: string | undefined,
    applicationId: string,
    clientTenantId: string,
  ) {
    if (!tenantHint) {
      return;
    }

    const tenant = await query<{ tenant_id: string }>(
      `SELECT tenant_id
       FROM auth_iam.tenant
       WHERE application_id = $2
         AND (
           tenant_id::text = $1
           OR tenant_slug = $1
         )
       LIMIT 1`,
      [tenantHint, applicationId],
    );

    if (
      !tenant.rows[0] ||
      tenant.rows[0].tenant_id !== clientTenantId
    ) {
      throw this.httpError(
        'OAuth client does not belong to the selected tenant',
        400,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Transaction persistence
  // ---------------------------------------------------------------------------

  private async readTransaction(
    id: string,
  ): Promise<EmbeddedLoginTransaction> {
    const result = await query<{
      payload: EmbeddedLoginTransaction;
      expires_at: Date | null;
    }>(
      `SELECT payload, expires_at
       FROM auth_iam.oidc_artifacts
       WHERE artifact_id = $1
         AND model_name = 'EmbeddedLogin'
       LIMIT 1`,
      [id],
    );

    const row = result.rows[0];

    if (
      !row ||
      (
        row.expires_at &&
        new Date(row.expires_at).getTime() <= Date.now()
      )
    ) {
      throw this.httpError(
        'Embedded login transaction expired. Start again.',
        400,
      );
    }

    return row.payload;
  }

  private async updateTransaction(
    id: string,
    payload: EmbeddedLoginTransaction,
  ) {
    await query(
      `UPDATE auth_iam.oidc_artifacts
       SET payload = $2
       WHERE artifact_id = $1
         AND model_name = 'EmbeddedLogin'
         AND expires_at > now()`,
      [id, JSON.stringify(payload)],
    );
  }

  // ---------------------------------------------------------------------------
  // Tenant membership
  // ---------------------------------------------------------------------------

  private async assertMembership(
    userId: string,
    tenantId: string,
  ) {
    const membership = await query(
      `SELECT 1
       FROM iam.tenant_membership
       WHERE auth_user_id = $1
         AND application_id = (
           SELECT application_id
           FROM auth_iam.tenant
           WHERE tenant_id = $2
         )
         AND tenant_id = $2
         AND status = 'active'
       LIMIT 1`,
      [userId, tenantId],
    );

    if (!membership.rowCount) {
      throw this.httpError(
        'No active membership for this workspace',
        403,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Error helper
  // ---------------------------------------------------------------------------

  private httpError(message: string, statusCode: number) {
    return Object.assign(
      new Error(message),
      { statusCode },
    );
  }
}
