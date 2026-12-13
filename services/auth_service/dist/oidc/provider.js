import Provider from 'oidc-provider';
import { config } from '../config.js';
import { PgAdapter } from './adapter.js';
import { query } from '../db/pool.js';
export async function createOidcProvider() {
    const signing = await query(`SELECT public_jwk,private_jwk,active FROM auth_iam.signing_keys ORDER BY created_at DESC`);
    const activeKey = signing.rows.find((row) => row.active);
    if (!activeKey) {
        throw new Error('No active signing key. Run npm run keys:generate before starting the OIDC provider.');
    }
    // The installed oidc-provider major version has stricter typings than the
    // runtime options used by this adapter. Keep the provider boundary isolated
    // here so the rest of the service remains strongly typed.
    return new Provider(config.AUTH_ISSUER, {
        adapter: (name) => new PgAdapter(name),
        routes: { authorization: '/oauth/auth', token: '/oauth/token', userinfo: '/oauth/me', jwks: '/jwks', revocation: '/oauth/revocation', introspection: '/oauth/introspection', end_session: '/oauth/logout' },
        // Publish retained public keys so tokens signed before rotation remain verifiable.
        jwks: { keys: signing.rows.map((row) => row.active ? row.private_jwk : row.public_jwk) },
        // Client records are loaded lazily by PgAdapter.find('Client', client_id).
        clients: [],
        findAccount: async (_ctx, sub) => {
            const r = await query(`SELECT user_id,email_normalized,display_name,email_verified_at FROM auth_iam.users
         WHERE user_id=$1 AND status='active'`, [sub]);
            const u = r.rows[0];
            if (!u)
                return undefined;
            return {
                accountId: u.user_id,
                async claims() {
                    return { sub: u.user_id, email: u.email_normalized ?? undefined,
                        email_verified: !!u.email_verified_at, name: u.display_name ?? undefined };
                }
            };
        },
        interactions: {
            url: (_ctx, interaction) => `${config.OIDC_INTERACTION_URL}/${interaction.uid}`
        },
        features: {
            devInteractions: { enabled: false },
            clientCredentials: { enabled: true },
            introspection: { enabled: true },
            revocation: { enabled: true },
            rpInitiatedLogout: { enabled: true },
            resourceIndicators: { enabled: false },
            deviceFlow: { enabled: false },
            ciba: { enabled: false },
            registration: { enabled: false }
        },
        claims: {
            openid: ['sub'],
            profile: ['name'],
            email: ['email', 'email_verified']
        },
        pkce: { required: () => true, methods: ['S256'] },
        ttl: {
            AccessToken: 10 * 60,
            IdToken: 10 * 60,
            RefreshToken: 30 * 24 * 60 * 60,
            AuthorizationCode: 60
        },
        formats: { AccessToken: 'jwt' },
        async extraTokenClaims(_ctx, token) {
            const clientId = token.clientId;
            if (!clientId)
                return {};
            const r = await query(`SELECT application_id,tenant_id FROM auth_iam.oauth_clients
         WHERE client_id=$1 AND status='active'`, [clientId]);
            const client = r.rows[0];
            return client ? { app_id: client.application_id, ...(client.tenant_id ? { tenant_id: client.tenant_id } : {}) } : {};
        },
        rotateRefreshToken: async (_ctx, token) => token.grantId !== undefined,
        cookies: { keys: [config.AUTH_COOKIE_SECRET] }
    });
}
