import fp from 'fastify-plugin'
import env from '@fastify/env'
import type { FastifyBaseLogger, FastifyTypeProvider, FastifyTypeProviderDefault, RawReplyDefaultExpression, RawRequestDefaultExpression, RawServerBase, RawServerDefault } from 'fastify'

export default fp(async (app) => {
  await app.register(env, {
    schema: {
      type: 'object',
      required: ['PORT', 'DATABASE_URL', 'KEYCLOAK_ISSUER', 'KEYCLOAK_JWKS_URL'],
      properties: {
        PORT: { type: 'string', default: '3001' },
        LOG_LEVEL: { type: 'string', default: 'info' },
        DATABASE_URL: { type: 'string' },
        DEFAULT_CPANEL_SCHEMA: { type: 'string', default: 'test_cpanel' },
        CORS_ORIGIN: { type: 'string', default: '*' },
        TENANT_BASE_DOMAIN: { type: 'string', default: 'localtest.me' },
        TENANT_HEADER_NAME: { type: 'string', default: 'x-tenant-id' },
        TENANT_HEADER_SLUG_NAME: { type: 'string', default: 'x-tenant-slug' },
        TENANT_HEADER_PRECEDENCE: { type: 'string', default: 'header_then_subdomain' },
        JWT_SECRET: { type: 'string' },
        JWT_REFRESH_SECRET: { type: 'string' },
        JWT_EXPIRY: { type: 'string', default: '15m' },
        JWT_REFRESH_EXPIRY: { type: 'string', default: '7d' },
        SESSION_COOKIE_NAME: { type: 'string', default: 'studes_session' },
        SESSION_COOKIE_SECRET: { type: 'string' },
        KEYCLOAK_ISSUER: { type: 'string', default: 'http://localhost:8080/realms/saas' },
        KEYCLOAK_JWKS_URL: { type: 'string', default: 'http://keycloak:8080/realms/saas/protocol/openid-connect/certs' },
        KEYCLOAK_CLIENT_ID: { type: 'string', default: 'crm-service' },
        KEYCLOAK_AUDIENCE: { type: 'string', default: 'crm-service' },
      },
    },
    dotenv: true,
    confKey: 'env',
  })
})

declare module 'fastify' {
  interface FastifyInstance<
    RawServer extends RawServerBase = RawServerDefault,
    RawRequest extends RawRequestDefaultExpression<RawServer> = RawRequestDefaultExpression<RawServer>,
    RawReply extends RawReplyDefaultExpression<RawServer> = RawReplyDefaultExpression<RawServer>,
    Logger extends FastifyBaseLogger = FastifyBaseLogger,
    TypeProvider extends FastifyTypeProvider = FastifyTypeProviderDefault
  > {
    env: {
      PORT: string
      LOG_LEVEL: string
      DATABASE_URL: string
      DEFAULT_CPANEL_SCHEMA: string
      CORS_ORIGIN: string
      TENANT_BASE_DOMAIN: string
      TENANT_HEADER_NAME: string
      TENANT_HEADER_SLUG_NAME: string
      TENANT_HEADER_PRECEDENCE: string
      JWT_SECRET: string
      JWT_REFRESH_SECRET?: string
      JWT_EXPIRY: string
      JWT_REFRESH_EXPIRY: string
      SESSION_COOKIE_NAME: string
      SESSION_COOKIE_SECRET: string
      KEYCLOAK_ISSUER: string
      KEYCLOAK_JWKS_URL: string
      KEYCLOAK_CLIENT_ID: string
      KEYCLOAK_AUDIENCE: string
    }
  }
}
