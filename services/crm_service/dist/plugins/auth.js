"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_plugin_1 = __importDefault(require("fastify-plugin"));
const jwt_1 = __importDefault(require("@fastify/jwt"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const KeycloakAuthService_1 = require("../services/auth/KeycloakAuthService");
exports.default = (0, fastify_plugin_1.default)(async (app) => {
    // @fastify/jwt remains available only for legacy admin-login endpoints.
    // Protected service routes use KeycloakAuthService below.
    const jwtSecret = app.env?.JWT_SECRET ?? process.env.JWT_SECRET ?? 'legacy-only-secret-change-me';
    const cookieSecret = app.env?.SESSION_COOKIE_SECRET ?? process.env.SESSION_COOKIE_SECRET;
    await app.register(jwt_1.default, {
        secret: jwtSecret,
        sign: { algorithm: 'HS256', iss: 'studes-crm', aud: 'crm-admin' },
        verify: { algorithms: ['HS256'], allowedIss: 'studes-crm', allowedAud: 'crm-admin' },
    });
    if (cookieSecret) {
        await app.register(cookie_1.default, { secret: cookieSecret, hook: 'onRequest' });
    }
    app.decorate('keycloakAuth', new KeycloakAuthService_1.KeycloakAuthService(app.env.KEYCLOAK_ISSUER, app.env.KEYCLOAK_JWKS_URL, app.env.KEYCLOAK_CLIENT_ID, app.env.KEYCLOAK_AUDIENCE));
});
