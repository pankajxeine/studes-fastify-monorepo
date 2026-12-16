import type { FastifyRequest, FastifyReply } from 'fastify'
import { decodeJwt } from 'jose'
import { UnauthorizedError } from '..'
import { verifyCentralAccessToken } from '../../services/auth/central-auth'

/**
 * Authenticate either the explicitly supported legacy CRM HS256 token or the
 * central Auth Service RS256 token. A failed central verification is never
 * retried with the legacy secret: doing so masks the real verification error.
 */
export async function jwtAuthGuard(request: FastifyRequest, _reply: FastifyReply) {
  const token = extractToken(request)
  if (!token) {
    throw new UnauthorizedError('Authorization token is required')
  }

  try {
    // Unverified decoding is used only to select the verifier. The selected
    // verifier still validates the signature and its own issuer/audience.
    const unverifiedClaims = decodeJwt(token)

    if (unverifiedClaims.iss === 'studes-crm') {
      request.user = await request.jwtVerify()
      return
    }

    request.user = await verifyCentralAccessToken(request.server, request)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown token validation error'
    request.log.warn(
      { validationError: message },
      'Access token validation failed',
    )
    throw new UnauthorizedError('Invalid or expired token', message)
  }
}

export function extractToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization
  if (!authHeader) return null

  const match = /^Bearer\s+(\S+)$/i.exec(authHeader)
  return match?.[1] ?? null
}

export function getTokenPayload(request: FastifyRequest): any {
  return request.user
}
