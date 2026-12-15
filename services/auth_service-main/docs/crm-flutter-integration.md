# CRM and Flutter integration

The CRM service is a resource server, while authentication is issued by this
central auth service.

1. Flutter starts Authorization Code + PKCE at `/oauth/auth`, or uses the
   custom embedded credential interaction at `/auth/interactions`.
2. The Auth Service validates credentials, MFA, client registration, and tenant
   membership, then issues a short-lived authorization code.
3. Flutter exchanges the authorization code at `/oauth/token` using its PKCE
   verifier and receives OIDC tokens.
4. CRM validates that token using `AUTH_JWKS_URL` and checks the `tenant_id`
   claim against `x-tenant-id`.
5. Flutter stores `accessToken`, `tenantId`, and `applicationId`; subsequent
   CRM requests send the bearer token and `x-tenant-id`.

## CRM environment

```env
AUTH_ISSUER=http://localhost:9000
AUTH_JWKS_URL=http://localhost:9000/jwks
AUTH_CORS_ORIGIN=http://localhost:3030
AUTH_APPLICATION_ID=10000000-0000-4000-8000-000000000001
```

The Flutter public client is registered by `db:seed-demo` with
`http://localhost:3030/auth/callback` and does not have a client secret.
