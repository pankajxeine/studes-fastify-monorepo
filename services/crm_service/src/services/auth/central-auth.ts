import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose'
import type { FastifyInstance, FastifyRequest } from 'fastify'

/** Verifies access tokens issued by the central auth_service JWKS endpoint. */
export async function verifyCentralAccessToken(app: FastifyInstance, request: FastifyRequest): Promise<JWTPayload> {
  const authorization = request.headers.authorization
  if (!authorization?.match(/^Bearer\s+\S+$/i)) throw new Error('Bearer token is required')
  const token = authorization.replace(/^Bearer\s+/i, '')
  const jwks = createRemoteJWKSet(new URL(app.env.AUTH_JWKS_URL))
  const verified = await jwtVerify(token, jwks, {
    issuer: app.env.AUTH_ISSUER,
    ...(app.env.AUTH_APPLICATION_ID ? { audience: app.env.AUTH_APPLICATION_ID } : {})
  })
  if (verified.protectedHeader.typ !== 'at+jwt') throw new Error('Not an access token')
  if (typeof verified.payload.sub !== 'string' || typeof verified.payload.tenant_id !== 'string') throw new Error('Central token is missing subject or tenant')
  const requestedTenant = request.headers['x-tenant-id']
  if (requestedTenant && requestedTenant !== verified.payload.tenant_id) throw new Error('Access token is bound to a different tenant')
  return verified.payload
}
