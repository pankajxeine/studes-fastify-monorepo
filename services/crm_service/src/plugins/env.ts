import fp from 'fastify-plugin'
import env from '@fastify/env'
import type { FastifyBaseLogger, FastifyTypeProvider, FastifyTypeProviderDefault, RawReplyDefaultExpression, RawRequestDefaultExpression, RawServerBase, RawServerDefault } from 'fastify'

export default fp(async (app) => {
  await app.register(env, {
    schema: {
      type: 'object',
      required: ['PORT', 'DATABASE_URL', 'AUTH_ISSUER', 'AUTH_JWKS_URL', 'AUTH_SERVICE_URL', 'AUTH_CLIENT_ID', 'AUTH_TENANT_HOST'],
      properties: {
        PORT: { type: 'string', default: '3001' },
        LOG_LEVEL: { type: 'string', default: 'info' },
        DATABASE_URL: { type: 'string' },
        DEFAULT_CPANEL_SCHEMA: { type: 'string', default: 'test_cpanel' },
        CORS_ORIGIN: { type: 'string', default: '*' },
        JWT_SECRET: { type: 'string' },
        JWT_REFRESH_SECRET: { type: 'string' },
        JWT_EXPIRY: { type: 'string', default: '15m' },
        JWT_REFRESH_EXPIRY: { type: 'string', default: '7d' },
        SESSION_COOKIE_NAME: { type: 'string', default: 'studes_session' },
        SESSION_COOKIE_SECRET: { type: 'string' },
        KEYCLOAK_ISSUER: { type: 'string', default: 'https://saas-vqnuwe.us1.zitadel.cloud' },
        KEYCLOAK_JWKS_URL: { type: 'string', default: 'https://saas-vqnuwe.us1.zitadel.cloud/oauth/v2/keys' },
        KEYCLOAK_CLIENT_ID: { type: 'string', default: '403516816275665945' },
        KEYCLOAK_AUDIENCE: { type: 'string', default: '403516816275665945' },
        AUTH_SERVICE_URL: { type: 'string', default: 'http://localhost:9000' },
        AUTH_ISSUER: { type: 'string', default: 'http://localhost:9000' },
        AUTH_JWKS_URL: { type: 'string', default: 'http://localhost:9000/jwks' },
        AUTH_APPLICATION_ID: { type: 'string', default: '' },
        AUTH_CLIENT_ID: { type: 'string', default: 'demo-school-web' },
        AUTH_TENANT_HOST: { type: 'string', default: 'localhost' },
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
      AUTH_SERVICE_URL: string
      AUTH_ISSUER: string
      AUTH_JWKS_URL: string
      AUTH_APPLICATION_ID: string
      AUTH_CLIENT_ID: string
      AUTH_TENANT_HOST: string
    }
  }
}
