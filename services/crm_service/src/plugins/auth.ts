import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
import cookie from '@fastify/cookie'
import { KeycloakAuthService } from '../services/auth/KeycloakAuthService'

export default fp(async (app) => {
  // @fastify/jwt remains available only for legacy admin-login endpoints.
  // Protected service routes use KeycloakAuthService below.
  const jwtSecret = app.env?.JWT_SECRET ?? process.env.JWT_SECRET ?? 'legacy-only-secret-change-me'
  const cookieSecret = app.env?.SESSION_COOKIE_SECRET ?? process.env.SESSION_COOKIE_SECRET

  await app.register(jwt, {
    secret: jwtSecret,
    sign: { algorithm: 'HS256', iss: 'studes-crm', aud: 'crm-admin' },
    verify: { algorithms: ['HS256'], allowedIss: 'studes-crm', allowedAud: 'crm-admin' },
  })
  if (cookieSecret) {
    await app.register(cookie, { secret: cookieSecret, hook: 'onRequest' })
  }

  app.decorate('keycloakAuth', new KeycloakAuthService(
    app.env.KEYCLOAK_ISSUER,
    app.env.KEYCLOAK_JWKS_URL,
    app.env.KEYCLOAK_CLIENT_ID,
    app.env.KEYCLOAK_AUDIENCE,
  ))
})

declare module 'fastify' {
  interface FastifyInstance {
    keycloakAuth: KeycloakAuthService
  }
}
