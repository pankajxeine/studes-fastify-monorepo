# CRM and Flutter integration

The CRM service is now the browser-facing API, but authentication is issued by
this central auth service.

1. Flutter posts credentials to CRM `POST /auth/admin/login`.
2. CRM forwards the credentials and tenant hostname to
   `POST /v1/auth/credentials` on auth service.
3. Auth service validates the public OAuth client, password, tenant domain, and
   active tenant membership, then signs an `at+jwt` access token.
4. CRM validates that token using `AUTH_JWKS_URL` and checks the `tenant_id`
   claim against `x-tenant-id`.
5. Flutter stores `accessToken`, `tenantId`, and `applicationId`; subsequent
   CRM requests send the bearer token and `x-tenant-id`.

## CRM environment

```env
AUTH_SERVICE_URL=http://localhost:9000
AUTH_ISSUER=http://localhost:9000
AUTH_JWKS_URL=http://localhost:9000/jwks
AUTH_APPLICATION_ID=10000000-0000-4000-8000-000000000001
AUTH_CLIENT_ID=demo-school-web
AUTH_TENANT_HOST=localhost
```

The credential exchange is a migration bridge for the current first-party
login screen. New browser/mobile clients should use Authorization Code + PKCE
against the OIDC endpoints instead of sending passwords through an API.
