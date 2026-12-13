"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_plugin_1 = __importDefault(require("fastify-plugin"));
const env_1 = __importDefault(require("@fastify/env"));
exports.default = (0, fastify_plugin_1.default)(async (app) => {
    await app.register(env_1.default, {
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
    });
});
