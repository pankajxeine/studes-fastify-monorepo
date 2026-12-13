# Lightweight tenant authentication

`services/auth_service` is a separate Fastify service. It does not depend on Keycloak or Zitadel.

## Tenant isolation

Every token request requires `x-tenant-id`. The service resolves that UUID in `public.tenants`, then reads only from that tenant's validated `schema_name`. The token contains `tenant_id` and the audience is the same tenant UUID. Downstream services must verify the signature, issuer, audience, and require that `token.tenant_id` equals their resolved tenant context; never trust a tenant id from the request body.

## Supported flows

- `client_credentials`: a tenant client authenticates with `client_id` and `client_secret`.
- `password`: a tenant user authenticates against `iam_app_user`.
- `sso_token`: an internal SSO adapter can exchange a verified provider subject. The adapter must send `x-sso-internal-secret`; this endpoint does not accept unverified browser claims.

Create a tenant with `npm run db:create-tenant -- <slug> [name]`. The command creates the tenant auth tables and prints the generated client secret once. Only the hash is stored in `iam_auth_client`.

The token endpoint accepts JSON or standard `application/x-www-form-urlencoded` requests. Client authentication can be sent in the body or as HTTP Basic authentication.

```http
POST /oauth/token
x-tenant-id: <tenant uuid>
content-type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=st_...&client_secret=...
```

For credential login, send `grant_type=password`, `username`, and `password` in addition to the client credentials. The OAuth-compatible introspection endpoint is `/oauth/introspect`.

Use the resulting bearer token for tenant APIs. A token issued for tenant A must be rejected when the request is resolved as tenant B.
