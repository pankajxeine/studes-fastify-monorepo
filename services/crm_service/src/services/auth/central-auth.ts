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

/** Calls auth_service credential exchange; CRM remains the browser-facing API. */
export async function loginWithCentralAuth(app: FastifyInstance, request: FastifyRequest, input: { email: string; password: string }) {
  const hostname = String(request.headers['x-tenant-host'] ?? app.env.AUTH_TENANT_HOST)
  const response = await fetch(`${app.env.AUTH_SERVICE_URL.replace(/\/$/, '')}/v1/auth/credentials`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: input.email, password: input.password, clientId: app.env.AUTH_CLIENT_ID, hostname })
  })
  const payload = await response.json() as Record<string, any>
  if (!response.ok) throw Object.assign(new Error(payload.message ?? payload.error ?? 'Central authentication failed'), { statusCode: response.status })
  return {
    accessToken: payload.accessToken, expiresIn: String(payload.expiresIn ?? 600), refreshToken: null,
    tenantId: payload.tenantId, applicationId: payload.applicationId,
    user: { id: payload.user?.id, username: payload.user?.email, email: payload.user?.email, full_name: payload.user?.fullName }
  }
}
