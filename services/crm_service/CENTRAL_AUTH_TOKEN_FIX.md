# Central Auth Service token verification fix

## Required environment values

Configure these values in the CRM API deployment. They must match the central Auth Service configuration:

- `AUTH_ISSUER`: exact `iss` claim emitted by the Auth Service.
- `AUTH_JWKS_URL`: reachable URL that returns the Auth Service signing public keys as a JWKS document.
- `AUTH_RESOURCE_AUDIENCE`: exact `aud` value registered for the CRM resource server in `auth_iam.resource_servers.audience`.

Example for local development only:

```dotenv
AUTH_ISSUER=http://localhost:9000
AUTH_JWKS_URL=http://localhost:9000/jwks
AUTH_RESOURCE_AUDIENCE=http://localhost:3030
```

If the CRM API runs in Docker, `localhost` inside the CRM container points to that container. Set `AUTH_JWKS_URL` to the Auth Service's Docker DNS name (for example `http://auth-service:9000/jwks`). Keep `AUTH_ISSUER` equal to the exact issuer claim in the token; it does not have to use the same network hostname as `AUTH_JWKS_URL`.

## What changed

- Reuse a `jose` remote JWKS resolver so keys are cached and refreshed by `jose` instead of constructing a new resolver on every request.
- Restrict central access-token verification to RS256 and validate issuer, audience, expiry, not-before, and signature through `jwtVerify`.
- Require `sub`, `tenant_id`, and the configured CRM resource audience.
- Stop retrying a failed central RS256 verification with the legacy CRM HS256 secret. The old fallback was masking the original central-token verification failure as a signature error.
- Preserve legacy CRM HS256 verification only when the unverified issuer selects the legacy verifier; that verifier still validates the HS256 signature, issuer, and audience.
- Log the validation failure reason without logging the bearer token.

## Apply

Install dependencies and rebuild generated JavaScript before starting the service:

```bash
npm install
npm run build
npm start
```

Do not run the old `dist` output without rebuilding it after applying these source changes.
