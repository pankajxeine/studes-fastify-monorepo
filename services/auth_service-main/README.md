# Fastify Multi-Application / Multi-Tenant Authorization Server

A TypeScript/Fastify authorization-server foundation for a SaaS platform with:
- One global identity per person (`auth_iam.users`)
- Multiple applications and multiple tenants per application
- Tenant onboarding that creates a confidential OAuth client ID/secret
- Authorization Code + PKCE, OIDC discovery/JWKS, refresh tokens and revocation through `oidc-provider`
- Password login, TOTP MFA, tenant-branded login context
- Tenant-specific outbound OIDC SSO connections
- Tenant-local users, roles and policies in each tenant schema
- Central application IAM and tenant membership checks

## Important status

This is a production-oriented implementation foundation, not a certified or production-validated identity product. The OIDC protocol engine is delegated to `oidc-provider` (currently pinned to `^9.16.1`); this project supplies the Fastify host, PostgreSQL adapter, tenant/client registry, interaction handlers, credential/MFA services, and onboarding APIs. Before production, run the included integration/security test plan, review provider v9 APIs against the installed package, complete email delivery and SSO callback UX, and perform an independent security review.

## Security rules

1. Never put `client_secret` in Flutter Web, mobile binaries, JavaScript, or source control.
2. Browser apps use Authorization Code + PKCE. Prefer a same-origin BFF with HttpOnly, Secure, SameSite cookies and server-side refresh-token storage.
3. A tenant's confidential client secret is used only by a trusted backend.
4. Tenant administrators can manage only their tenant membership/profile/roles/policies through scoped application APIs. They cannot read or mutate `auth_iam.users`, credentials, MFA secrets, signing keys, or another tenant.
5. The tenant and application are resolved from a verified hostname or a validated application+tenant slug. Never trust a raw `tenant_id` or schema name from a browser header.
6. Global identity is keyed by `sub`/UUID. External identity links use `(issuer, subject)`, never email alone.
7. Use HTTPS, exact redirect URI allowlists, PKCE S256, state, nonce, refresh-token rotation, rate limiting, CSRF protection and audit trails.
8. This project intentionally disables Resource Owner Password Credentials. Credential login is performed in the first-party login interaction, not by giving applications the user's password grant.

## Layout

- `src/server.ts` - process entry point and listener
- `src/app.ts` - Fastify application/plugin composition
- `src/db/sequelize.ts` - shared Sequelize/PostgreSQL connection
- `src/db/models.ts` - central identity Sequelize models
- `src/db/database.ts` - single Sequelize query/transaction/connection boundary
- `src/modules/embedded-login/routes/` - embedded OAuth interaction HTTP routes
- `src/modules/embedded-login/services/` - embedded-login orchestration and authorization-code issuance
- `src/oidc/provider.ts` - OIDC provider setup and persistence adapter
- `src/auth/*` - password, TOTP MFA, SSO connection primitives
- `src/tenants/*` - application/tenant/domain discovery and onboarding
- `src/iam/*` - tenant membership and authorization boundaries
- `src/platform/*` - platform role/permission checks
- `src/tenant-admin/*` - tenant-scoped user, role and policy operations
- `src/routes/admin.routes.ts` - protected platform and tenant admin APIs
- `db/migrations/*` - global identity/control-plane schema
- `db/tenant-template/*` - tenant-local IAM schema template
- `flutter-example/` - Flutter Web PKCE/BFF integration guidance
- `examples/web-demo/` - runnable browser UI: login, MFA challenge, consent, callback and tenant-admin dashboard
- `docs/ui-flow.md` - UI walkthrough and demo setup
- `docker-compose.yml` - PostgreSQL + auth service

## Persistence conventions

The auth service uses Sequelize as its database connection and model layer,
following the CRM service convention. Central identity tables are addressed
through the `auth_iam` schema and are represented by models in
`src/db/models.ts`. All database access uses the shared Sequelize instance in `src/db/sequelize.ts`.
`src/db/database.ts` is the single query and transaction boundary for the
OIDC provider adapter and schema-aware provisioning statements; it does not
create or expose a separate `pg.Pool` or client. Use Sequelize models for
identity entities and `withTransaction()` for multi-step writes.

## Run locally

```bash
cp .env.example .env
# For local Node execution, DATABASE_URL should point to localhost.
npm install
npm run db:migrate
npm run keys:generate
npm run db:seed-demo
npm run dev
```

Open `http://localhost:9000/demo`.

For detailed embedded-login and OIDC token-exchange stage logs, set
`LOG_LEVEL=debug` before starting the service. Logs include validation stage
and safe request metadata, but never log passwords, authorization codes, or
PKCE verifiers.

## Run with Docker Compose

```bash
cp .env.example .env
# docker-compose overrides DATABASE_URL to use the postgres service hostname.
docker compose up --build -d
# Optional sample tenant and demo administrator:
docker compose --profile demo run --rm demo-seed
```

Open `http://localhost:9000/demo`. The migration and signing-key bootstrap services run once before the auth service. The demo seed is deliberately opt-in and should not be run in production.

## Main endpoints

- `GET /.well-known/openid-configuration`
- `GET /jwks`
- `GET /health`
- `GET /v1/discovery/domain/:hostname`
- `POST /v1/platform/applications`
- `POST /v1/platform/applications/:applicationId/tenants`
- `POST /v1/platform/tenants/:tenantId/oauth-client` (one-time secret return)
- `GET /interaction/:uid` (hosted login/consent UI)
- `POST /interaction/:uid/login` (credential verification bound to OIDC interaction)
- `POST /interaction/:uid/mfa` (interaction-bound TOTP challenge)
- `POST /interaction/:uid/consent` (OIDC consent)
- `POST /auth/interactions` (Flutter embedded-login transaction creation)
- `POST /auth/interactions/:interactionId/credentials` (credential verification)
- `POST /auth/interactions/:interactionId/mfa` (interaction-bound TOTP verification)
- `POST /v1/me/mfa/totp/enroll` and `POST /v1/me/mfa/totp/confirm` (authenticated self-service MFA setup)
- OIDC protocol endpoints: `/oauth/auth`, `/oauth/token`, `/oauth/me`, `/oauth/revocation`; discovery at `/.well-known/openid-configuration`; JWKS at `/jwks`.
- `GET /demo` - sample SchoolSpace browser app (run `npm run db:seed-demo` first).

Platform endpoints use the global `auth_iam.platform_user_role` / role-permission catalogue. The first `platform_super_admin` must be bootstrapped out of band using `docs/bootstrap-platform-admin.sql`; do not expose public self-enrollment.

## Migrations

Run `npm run db:migrate` (or the Compose migration service) to apply the ordered, tracked `001`–`005` global migrations. Apply `tenant_iam.sql` once per tenant using a safely quoted schema identifier from the trusted provisioning service. The tenant template deliberately has no FK to `auth_iam.users`, because tenant DB/schema roles must not gain cross-schema identity access; `auth_user_id` is a UUID reference validated through the application service.

## OAuth client model

Each tenant receives:
- public `client_id` for its browser/mobile client (no secret, PKCE required)
- confidential `client_id` + one-time `client_secret` for its BFF/backend (SHA-256 verifier plus authenticated-encrypted secret for the OIDC provider; shown once)
- exact redirect URI allowlist
- application ID and tenant ID binding
- allowed scopes and grant types

Do not use one secret for both public and confidential clients. Tenant onboarding can create both clients.

## SSO

`tenant_sso_connection` stores encrypted outbound IdP client secrets and issuer/metadata configuration. The sample service validates and stores connection configuration but a complete customer-facing SSO setup wizard, callback orchestration, account-linking policy, and provider-specific edge cases must be completed for each IdP. External identities are linked by `(issuer, subject)`. Never auto-link accounts solely because email addresses match.

## Production checklist

- Replace local/dev signing keys with KMS/HSM-backed rotation; retain old public JWKs until every token signed by the retired key has expired.
- Encrypt SSO client secrets with KMS envelope encryption.
- Implement email verification, password reset, invitation and recovery delivery.
- Implement login lockout/risk engine and distributed rate limiting (Redis).
- Implement TOTP recovery codes, re-authentication before enrollment, and a recovery workflow.
- Implement trusted proxy/host allowlist and domain verification.
- Configure provider adapter persistence and test all OIDC flows against the exact pinned version. The dynamic `Client` adapter now loads active client metadata from PostgreSQL; verify this with the integration suite before production.
- Add integration tests for discovery, authorization code + PKCE, refresh rotation/reuse detection, logout, revocation, MFA, tenant boundary and SSO.
- Add backups, key rotation runbooks, audit retention and incident response.

See `docs/admin-api.md` for platform-admin and tenant-admin API routes and permission requirements. See `docs/ui-flow.md` for the runnable UI and `flutter-example/README.md` for the Flutter Web/BFF integration pattern.
