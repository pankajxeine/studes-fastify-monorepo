
import Provider, {
  errors,
  type KoaContextWithOIDC,
} from 'oidc-provider';

import type { FastifyBaseLogger } from 'fastify';

import { config } from '../config.js';
import { PgAdapter } from './adapter.js';
import { query } from '../db/database.js';
import { AccessTokenClaimsService } from './access-token-claims.service.js';

interface ResourceServerRecord {
  resource_server_id: string;
  resource_identifier: string;
  audience: string;
  access_token_ttl: number;
  scopes: string[];
}

interface ResourceServerClient {
  clientId: string;
}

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
    resource: getString('resource'),
    scope: getString('scope'),
    authorizationCodeProvided: Boolean(getString('code')),
    codeVerifierProvided: Boolean(getString('code_verifier')),
  };
}

/**
 * Resolve resource servers assigned to an OAuth client.
 *
 * Supports:
 * - Application-level resource servers (tenant_id IS NULL)
 * - Tenant-specific resource servers
 * - Active OAuth client-resource mappings
 * - Active resource-server scopes
 */
async function findClientResourceServers(
  clientId: string,
): Promise<ResourceServerRecord[]> {
  const result = await query<ResourceServerRecord>(
    `
    SELECT
      rs.resource_server_id,
      rs.resource_identifier,
      rs.audience,
      rs.access_token_ttl,
      COALESCE(
        ARRAY_AGG(DISTINCT rss.scope_code ORDER BY rss.scope_code)
          FILTER (WHERE rss.scope_code IS NOT NULL),
        ARRAY[]::varchar[]
      )::text[] AS scopes

    FROM auth_iam.oauth_clients oc

    INNER JOIN auth_iam.oauth_client_resources ocr
      ON ocr.client_id = oc.client_id
     AND ocr.status = 'active'

    INNER JOIN auth_iam.resource_servers rs
      ON rs.resource_server_id = ocr.resource_server_id
     AND rs.application_id = oc.application_id
     AND (
       rs.tenant_id IS NULL
       OR rs.tenant_id = oc.tenant_id
     )
     AND rs.status = 'active'

    LEFT JOIN auth_iam.resource_server_scopes rss
      ON rss.resource_server_id = rs.resource_server_id
     AND rss.status = 'active'

    WHERE oc.client_id = $1
      AND oc.status = 'active'

    GROUP BY
      rs.resource_server_id,
      rs.resource_identifier,
      rs.audience,
      rs.access_token_ttl

    ORDER BY rs.resource_identifier
    `,
    [clientId],
  );

  return result.rows;
}

/**
 * Resolve one resource server for an OAuth client.
 *
 * Rejects missing or ambiguous resource configurations.
 */
async function findClientResourceServer(
  clientId: string,
  resourceIdentifier: string,
): Promise<ResourceServerRecord> {
  const resources = await findClientResourceServers(clientId);

  const resource = resources.find(
    (item) => item.resource_identifier === resourceIdentifier,
  );

  if (!resource) {
    throw new errors.InvalidTarget();
  }

  if (
    !resource.audience ||
    !Number.isInteger(Number(resource.access_token_ttl)) ||
    Number(resource.access_token_ttl) <= 0 ||
    !resource.scopes.length
  ) {
    throw new Error(
      `Invalid resource server configuration: ${resource.resource_identifier}`,
    );
  }

  validateResourceIdentifier(resource.resource_identifier);

  return resource;
}

/**
 * HTTPS is required outside local development.
 * HTTP is permitted only for localhost addresses.
 */
function validateResourceIdentifier(identifier: string): void {
  let url: URL;

  try {
    url = new URL(identifier);
  } catch {
    throw new errors.InvalidTarget();
  }

  const isLocalhost =
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1' ||
    url.hostname === '[::1]';

  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalhost)) {
    throw new errors.InvalidTarget();
  }

  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new errors.InvalidTarget();
  }
}

export async function createOidcProvider(
  logger: FastifyBaseLogger,
) {
  const accessTokenClaims = new AccessTokenClaimsService();

  const signing = await query<{
    public_jwk: Record<string, unknown>;
    private_jwk: Record<string, unknown>;
    active: boolean;
  }>(
    `
    SELECT public_jwk, private_jwk, active
    FROM auth_iam.signing_keys
    ORDER BY created_at DESC
    `,
  );

  const activeKey = signing.rows.find((row) => row.active);

  if (!activeKey) {
    throw new Error(
      'No active signing key. Run npm run keys:generate before starting the OIDC provider.',
    );
  }

  const provider = new Provider(config.AUTH_ISSUER, {
    adapter: (name: string) => new PgAdapter(name),

    routes: {
      authorization: '/oauth/auth',
      token: '/oauth/token',
      userinfo: '/oauth/me',
      jwks: '/jwks',
      revocation: '/oauth/revocation',
      introspection: '/oauth/introspection',
      end_session: '/oauth/logout',
    },

    jwks: {
      keys: signing.rows.map((row) =>
        row.active ? row.private_jwk : row.public_jwk,
      ),
    },

    // OAuth clients are loaded lazily through PgAdapter.
    clients: [],

    findAccount: async (_ctx: any, sub: string) => {
      const result = await query<{
        user_id: string;
        email_normalized: string | null;
        display_name: string | null;
        email_verified_at: Date | null;
      }>(
        `
        SELECT
          user_id,
          email_normalized,
          display_name,
          email_verified_at
        FROM auth_iam.users
        WHERE user_id = $1
          AND status = 'active'
        `,
        [sub],
      );

      const user = result.rows[0];

      if (!user) {
        return undefined;
      }

      return {
        accountId: user.user_id,

        async claims() {
          return {
            sub: user.user_id,
            email: user.email_normalized ?? undefined,
            email_verified: Boolean(user.email_verified_at),
            name: user.display_name ?? undefined,
          };
        },
      };
    },

    interactions: {
      url: (_ctx: any, interaction: any) =>
        `${config.OIDC_INTERACTION_URL}/${interaction.uid}`,
    },

    features: {
      devInteractions: {
        enabled: false,
      },

      clientCredentials: {
        enabled: true,
      },

      introspection: {
        enabled: true,
      },

      revocation: {
        enabled: true,
      },

      rpInitiatedLogout: {
        enabled: true,
      },

      resourceIndicators: {
        enabled: true,

        /**
         * Resolve default resource from the database.
         *
         * If only one resource server is configured for the client,
         * it can be selected automatically.
         *
         * If multiple resource servers are configured, require
         * an explicit resource indicator.
         */
        defaultResource: async (
          _ctx: any,
          client: ResourceServerClient,
          oneOf?: string[],
        ) => {
          const resources = await findClientResourceServers(
            client.clientId,
          );

          const eligibleResources = oneOf?.length
            ? resources.filter((resource) =>
              oneOf.includes(resource.resource_identifier),
            )
            : resources;

          logger.info(
            {
              stage: 'oidc.resource.default',
              clientId: client.clientId,
              configuredResources: resources.map(
                (resource) => resource.resource_identifier,
              ),
              eligibleResources: eligibleResources.map(
                (resource) => resource.resource_identifier,
              ),
            },
            'Resolving default resource server',
          );

          if (eligibleResources.length === 0) {
            return undefined;
          }

          if (eligibleResources.length > 1) {
            logger.warn(
              {
                stage: 'oidc.resource.default.ambiguous',
                clientId: client.clientId,
                resources: eligibleResources.map(
                  (resource) => resource.resource_identifier,
                ),
              },
              'Multiple resource servers found; explicit resource is required',
            );

            return undefined;
          }

          const resource = eligibleResources[0];

          if (!resource) {
            return undefined;
          }

          validateResourceIdentifier(resource.resource_identifier);

          return resource.resource_identifier;
        },

        /**
         * Resolve resource-server configuration from PostgreSQL.
         *
         * This callback is used when oidc-provider resolves an
         * explicitly requested or previously granted resource.
         */
        getResourceServerInfo: async (
          _ctx: any,
          resourceIndicator: string,
          client: ResourceServerClient,
        ) => {
          logger.info(
            {
              stage: 'oidc.resource.resolve',
              clientId: client.clientId,
              resourceIdentifier: resourceIndicator,
              requestedScope: _ctx.oidc.params?.scope,
            },
            'Resolving resource server information',
          );

          const resource = await findClientResourceServer(
            client.clientId,
            resourceIndicator,
          );

          logger.info(
            {
              stage: 'oidc.resource.resolved',
              clientId: client.clientId,
              resourceServerId: resource.resource_server_id,
              resourceIdentifier: resource.resource_identifier,
              audience: resource.audience,
              accessTokenTTL: resource.access_token_ttl,
              allowedScopes: resource.scopes,
            },
            'Resource server configuration loaded from database',
          );

          return {
            // Active scopes configured for this resource server.
            scope: resource.scopes.join(' '),

            // Audience expected by the Resource API.
            audience: resource.audience,

            // Access token validity from database.
            accessTokenTTL: Number(resource.access_token_ttl),

            // Generate signed JWT access tokens.
            accessTokenFormat: 'jwt',

            jwt: {
              sign: {
                alg: 'RS256',
              },
            },
          };
        },

        // Reuse the resource authorized during the authorization
        // request when exchanging the code or refreshing the token.
        useGrantedResource: async (_ctx: any, _model: any) => true,
      },

      deviceFlow: {
        enabled: false,
      },

      ciba: {
        enabled: false,
      },

      registration: {
        enabled: false,
      },
    },

    claims: {
      openid: ['sub'],
      profile: ['name'],
      email: ['email', 'email_verified'],
    },

    pkce: {
      required: () => true,
      methods: ['S256'],
    },

    ttl: {
      AccessToken: 10 * 60,
      IdToken: 10 * 60,
      RefreshToken: 30 * 24 * 60 * 60,
      AuthorizationCode: 60,
      Interaction: 10 * 60,
      Session: 14 * 24 * 60 * 60,
    },

    async extraTokenClaims(_ctx: any, token: any) {
      return accessTokenClaims.build({
        accountId:
          typeof token.accountId === 'string'
            ? token.accountId
            : undefined,

        clientId:
          typeof token.clientId === 'string'
            ? token.clientId
            : undefined,
      });
    },


    rotateRefreshToken: async (ctx: any) => {
      const refreshToken = ctx.oidc.entities.RefreshToken;
      const client = ctx.oidc.entities.Client;

      ctx.log?.debug?.({
        stage: 'oidc.rotateRefreshToken',
        refreshTokenProvided: Boolean(refreshToken),
        clientId: client?.clientId,
        grantIdProvided: Boolean(refreshToken?.grantId),
      });

      if (!refreshToken) {
        throw new Error(
          'RefreshToken entity is missing from OIDC context',
        );
      }

      return Boolean(refreshToken.grantId);
    },

    cookies: {
      keys: [config.AUTH_COOKIE_SECRET],
    },

  } as any);

  // -----------------------------------------------------
  // OIDC event logging
  // -----------------------------------------------------

  provider.on('authorization.error', (ctx, error) => {
    logger.warn(
      {
        stage: 'oidc.authorization.failed',
        ...oidcLogFields(ctx),
        error: error.error,
        errorDescription: error.error_description,
        statusCode: error.statusCode,
      },
      'OIDC authorization failed',
    );
  });

  provider.on('authorization.success', (ctx) => {
    logger.debug(
      {
        stage: 'oidc.authorization.succeeded',
        ...oidcLogFields(ctx),
      },
      'OIDC authorization succeeded',
    );
  });

  provider.on('grant.error', (ctx, error) => {
    logger.warn(
      {
        stage: 'oidc.token_exchange.failed',
        ...oidcLogFields(ctx),
        error: error.error,
        errorDescription: error.error_description,
        statusCode: error.statusCode,
      },
      'OIDC token exchange failed',
    );
  });

  provider.on('grant.success', (ctx) => {
    logger.debug(
      {
        stage: 'oidc.token_exchange.succeeded',
        ...oidcLogFields(ctx),
      },
      'OIDC token exchange succeeded',
    );
  });

  provider.on('server_error', (ctx, error) => {
    logger.error(
      {
        stage: 'oidc.server_error',
        ...oidcLogFields(ctx),
        errorName: error.name,
        errorMessage: error.message,
      },
      'OIDC provider internal error',
    );
  });

  provider.on('access_token.saved', (token: any) => {
    logger.warn(
      {
        stage: 'oidc.access_token.saved.opaque',
        clientId: token.clientId,
        tokenKind: token.kind,
        hasResourceServer: Boolean(token.resourceServer),
        resourceServer: token.resourceServer?.identifier,
      },
      'Opaque access token was saved',
    );
  });

  provider.on('access_token.issued', (token: any) => {
    logger.info(
      {
        stage: 'oidc.access_token.issued.structured',
        clientId: token.clientId,
        tokenKind: token.kind,
        hasResourceServer: Boolean(token.resourceServer),
        resourceServer: token.resourceServer?.identifier,
        audience: token.resourceServer?.audience,
      },
      'Structured access token was issued',
    );
  });

  return provider;
}
