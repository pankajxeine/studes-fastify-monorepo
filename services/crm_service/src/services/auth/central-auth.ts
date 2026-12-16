import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTPayload,
} from 'jose'
import type { FastifyInstance, FastifyRequest } from 'fastify'

/**
 * Reuse jose's remote JWKS resolver. It caches the JWKS and refreshes it when
 * necessary (including when a token references a new `kid`). Creating a new
 * resolver for every request defeats that cache and causes needless requests.
 */
const jwksResolvers = new Map<string, ReturnType<typeof createRemoteJWKSet>>()

function getJwksResolver(jwksUrl: string) {
  let resolver = jwksResolvers.get(jwksUrl)
  if (!resolver) {
    resolver = createRemoteJWKSet(new URL(jwksUrl))
    jwksResolvers.set(jwksUrl, resolver)
  }
  return resolver
}

/** Verifies RS256 access tokens issued by the central Auth Service. */
export async function verifyCentralAccessToken(
  app: FastifyInstance,
  request: FastifyRequest,
): Promise<JWTPayload> {
  const authorization = request.headers.authorization
  if (!authorization?.match(/^Bearer\s+\S+$/i)) {
    throw new Error('Bearer token is required')
  }

  const token = authorization.replace(/^Bearer\s+/i, '')
  const issuer = app.env.AUTH_ISSUER.trim()
  const jwksUrl = app.env.AUTH_JWKS_URL.trim()
  const expectedAudience = app.env.AUTH_RESOURCE_AUDIENCE.trim()

  if (!issuer || !jwksUrl) {
    throw new Error('Central Auth Service issuer or JWKS URL is not configured')
  }
  if (!expectedAudience) {
    throw new Error('AUTH_RESOURCE_AUDIENCE must match the CRM resource-server audience')
  }

  const { payload, protectedHeader } = await jwtVerify(
    token,
    getJwksResolver(jwksUrl),
    {
      issuer,
      audience: expectedAudience,
      algorithms: ['RS256'],
      clockTolerance: 60,
    },
  )

  // Enforce the access-token type only if the issuer uses the RFC 9068 type.
  // This project currently issues `at+jwt`; change this check if its provider
  // is configured to issue another explicit access-token typ.
  if (protectedHeader.typ !== 'at+jwt') {
    throw new Error(`Unexpected access token typ: ${String(protectedHeader.typ ?? 'missing')}`)
  }

  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Central access token is missing subject')
  }
  if (typeof payload.tenant_id !== 'string' || payload.tenant_id.length === 0) {
    throw new Error('Central access token is missing tenant_id')
  }

  const requestedTenant = request.headers['x-tenant-id']
  if (requestedTenant && requestedTenant !== payload.tenant_id) {
    throw new Error('Access token is bound to a different tenant')
  }

  return payload
}
