# JWT access-token implementation

## What changed

- Kept the existing `oidc-provider` Authorization Code + PKCE, token, refresh,
  revocation, logout, UserInfo and JWKS endpoints.
- Kept `formats.AccessToken = 'jwt'` and RS256 signing (this was already
  configured in the supplied source).
- Added `AccessTokenClaimsService` to construct application/tenant identity
  claims from the trusted OAuth client registration and current database rows.
- Tenant-bound user tokens are only enriched when the user's membership is
  active for the exact application and tenant.
- Extended the existing `verifyAccessToken` principal with the new claims and
  pinned verification to RS256.
- Kept `app_id` as a compatibility claim while adding the clearer
  `application_id` name.

## Access-token claims

The provider supplies standard claims such as `iss`, `sub`, `client_id`,
`iat`, `exp`, `scope`, and the access-token type. The custom claims service
adds profile and workspace information:

- `email`, `email_verified`, `name`
- `app_id`, `application_id`, `application_code`, `application_name`
- `tenant_id`, `tenant_code`, `tenant_slug`, `tenant_name`
- `membership_id` for user tokens bound to a tenant

Client-credentials grants have application/tenant claims but no user or
membership claims.

## Resource API verification

A Resource API can use `jose` with `createRemoteJWKSet` and `jwtVerify`:
verify the exact configured issuer, RS256 signature, expiration, and
`typ=at+jwt`. It must additionally enforce its own audience. Configure and
test an audience strategy before exposing an API to multiple unrelated
resource servers. Do not accept an ID token as a Bearer access token.

After cryptographic verification, the API should re-check current tenant
membership and local roles/policies for protected operations. JWT claims are
a snapshot and can remain valid until token expiry after a membership change.

## Deployment / verification

1. Install dependencies using the lockfile/version policy used by your
   deployment, then run `npm run build`.
2. Start PostgreSQL and apply migrations (`npm run db:migrate`).
3. Ensure an active RS256 signing key exists (`npm run keys:ensure`).
4. Obtain a token using the existing Flutter Authorization Code + PKCE flow.
5. Decode the access token only for inspection (never as validation) and check
   the expected claims.
6. Fetch `GET /jwks` and confirm it contains no private JWK parameters such
   as `d`, `p`, `q`, `dp`, `dq`, `qi`, or `oth`.
7. Verify positive and negative cases: wrong signature, wrong issuer, expired
   token, ID token used as access token, inactive user, inactive client,
   inactive tenant, missing membership, and tenant A token used against
   tenant B.
8. Confirm that refresh-token rotation returns a newly signed access token
   with refreshed identity/workspace claims.

## Validation status

The archive was not built or integration-tested here because dependencies
were not installed in the supplied archive. A local `tsc --noEmit` attempt
could not complete because project dependencies and Node type declarations
were absent. Run the validation steps above in the target environment.
