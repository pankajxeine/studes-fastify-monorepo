import jwt, { type JwtPayload } from 'jsonwebtoken'
import jwksClient, { type JwksClient } from 'jwks-rsa'
import type { FastifyRequest } from 'fastify'
import { UnauthorizedError } from '../../core/errors/http-errors'

type KeycloakClaims = JwtPayload & {
  azp?: string
  scope?: string
  realm_access?: {
    roles?: string[]
  }
  resource_access?: Record<
    string,
    {
      roles?: string[]
    }
  >
  tenant_id?: string
  tenantId?: string
}

export class KeycloakAuthService {
  private readonly jwks: JwksClient
  private readonly clockTolerance = 5

  constructor(
    private readonly issuer: string,
    jwksUrl: string,
    private readonly clientId: string,
    private readonly audience: string
  ) {
    if (!issuer || !jwksUrl || !clientId || !audience) {
      throw new Error('Invalid Keycloak authentication configuration')
    }

    this.jwks = jwksClient({
      jwksUri: jwksUrl,
      cache: true,
      cacheMaxEntries: 5,
      cacheMaxAge: 10 * 60 * 1000,
      rateLimit: true,
      jwksRequestsPerMinute: 10,
      timeout: 5000
    })
  }

  async verifyRequest(request: FastifyRequest): Promise<KeycloakClaims> {
    const header = request.headers.authorization
    const match = header?.match(/^Bearer\s+(.+)$/i)

    if (!match) {
      throw new UnauthorizedError('Bearer token is required')
    }

    return this.verify(match[1].trim())
  }

  async verify(token: string): Promise<KeycloakClaims> {
    const decoded = jwt.decode(token, { complete: true })

    if (!decoded || typeof decoded === 'string' || !decoded.header.kid) {
      throw new UnauthorizedError('Invalid JWT header')
    }

    // Reject unsupported algorithms before retrieving a signing key.
    if (decoded.header.alg !== 'RS256') {
      throw new UnauthorizedError('Unsupported JWT algorithm')
    }

    try {
      const key = await this.publicKey(decoded.header.kid)

      const verified = jwt.verify(token, key, {
        algorithms: ['RS256'],
        issuer: this.issuer,
        audience: this.audience,
        clockTolerance: this.clockTolerance
      })

      if (typeof verified === 'string' || !verified.sub || typeof verified.exp !== 'number') {
        throw new Error('Required JWT claims are missing')
      }

      return verified as KeycloakClaims
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error
      }

      throw new UnauthorizedError('Invalid or expired Keycloak token')
    }
  }

  /**
   * Extract Keycloak realm roles and API client roles.
   * OAuth scopes are intentionally not treated as roles.
   */
  roles(claims: KeycloakClaims): string[] {
    const roles = new Set<string>()

    for (const role of claims.realm_access?.roles ?? []) {
      roles.add(role)
    }

    for (const role of claims.resource_access?.[this.clientId]?.roles ?? []) {
      roles.add(role)
    }

    return [...roles]
  }

  hasRole(claims: KeycloakClaims, requiredRole: string): boolean {
    return this.roles(claims).includes(requiredRole)
  }

  /**
   * OAuth scopes are separate from application permissions.
   */
  scopes(claims: KeycloakClaims): string[] {
    return (claims.scope ?? '').split(/\s+/).filter(Boolean)
  }

  hasScope(claims: KeycloakClaims, requiredScope: string): boolean {
    return this.scopes(claims).includes(requiredScope)
  }

  tenantId(claims: KeycloakClaims): string | undefined {
    return claims.tenant_id ?? claims.tenantId
  }

  private async publicKey(kid: string): Promise<string> {
    try {
      const signingKey = await this.jwks.getSigningKey(kid)
      return signingKey.getPublicKey()
    } catch {
      throw new UnauthorizedError('Unable to load Keycloak signing key')
    }
  }
}
