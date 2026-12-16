# API contract (initial)

## Platform provisioning (platform admin only)

`POST /v1/platform/applications`
```json
{"code":"school","name":"School App","baseDomain":"school-app.example.com"}
```

`POST /v1/platform/applications/{applicationId}/tenants`
```json
{"code":"abc","name":"ABC International School","slug":"abc-school","hostname":"abc.school-app.example.com"}
```

`POST /v1/platform/tenants/{tenantId}/oauth-client`
```json
{
  "applicationId":"<uuid>",
  "name":"ABC School",
  "redirectUris":["https://abc.school-app.example.com/auth/callback"],
  "postLogoutRedirectUris":["https://abc.school-app.example.com/"]
}
```

Response returns a public client ID and a confidential client ID/secret. The secret is shown once. Persist it in a secret manager on the BFF/backend.

## Discovery

`GET /v1/discovery/domain/abc.school-app.example.com`

Returns application and tenant metadata only. Domain must be verified and both records active.

## First-party login

Credential login is part of the hosted authorization interaction. It is not a Resource Owner Password Credentials grant. The browser posts credentials only to `/interaction/:uid/login`; the server validates the active provider interaction and tenant membership before completing it. TOTP challenges are bound to the interaction UID in `auth_iam.pending_mfa_challenges` and expire after five minutes.

## Tenant SSO

Tenant admin configures issuer, client ID and secret through an authenticated tenant admin endpoint. Auth service validates discovery metadata and encrypts the secret. The SSO connection table and encrypted secret primitive are included; provider-specific callback orchestration and account linking are not part of this milestone.


## Flutter embedded credential interaction

The Flutter `FastifyInteractionAuthRepository` uses these routes. They are
implemented by `src/modules/embedded-login/routes/embedded-login.routes.ts`;
transaction and authorization-code orchestration lives in the corresponding
service folder.

`POST /auth/interactions`
```json
{
  "client_id": "<public-client-id>",
  "redirect_uri": "http://localhost:3030/auth/callback",
  "response_type": "code",
  "scope": "openid profile email offline_access",
  "state": "<random-state>",
  "nonce": "<random-nonce>",
  "code_challenge": "<base64url-sha256-challenge>",
  "code_challenge_method": "S256",
  "tenant": "<tenant-uuid-or-slug>"
}
```

Response: `{ "interaction_id": "...", "expires_in": 600 }`.

`POST /auth/interactions/{interactionId}/credentials` accepts
`{ "username": "...", "password": "..." }`. It returns either
`{ "status": "mfa_required" }` or
`{ "status": "authorized", "redirect_uri": "<callback-with-code-and-state>" }`.

`POST /auth/interactions/{interactionId}/mfa` accepts `{ "code": "123456" }`
and returns the same authorized response. Flutter then exchanges the code at
`POST /oauth/token` using the original PKCE verifier. These interaction routes
are custom first-party APIs; they are not Zitadel endpoints and are not part
of the standard OIDC protocol.


## JWT access tokens

`POST /oauth/token` returns a signed RS256 JWT access token. Resource APIs
validate it locally using the public keys from `GET /jwks`; they must never
decode the ID token as an API credential. Access tokens expire after 10
minutes. Refresh tokens remain opaque to clients and are rotated by the
provider.

A tenant-bound user access token includes:
```json
{
  "sub": "<global-user-uuid>",
  "client_id": "<oauth-client-id>",
  "app_id": "<application-uuid>",
  "application_id": "<application-uuid>",
  "application_code": "school-app",
  "application_name": "School App",
  "tenant_id": "<tenant-uuid>",
  "tenant_code": "abc",
  "tenant_slug": "abc-school",
  "tenant_name": "ABC International School",
  "membership_id": "<membership-uuid>",
  "email": "user@example.com",
  "email_verified": true,
  "name": "Example User",
  "scope": "openid profile email",
  "iss": "https://auth.example.com",
  "iat": 1797350000,
  "exp": 1797350600
}
```
The example is illustrative; timestamps, identifiers and profile values are
issued from the active database records. Resource APIs must still check
current membership and tenant-local authorization.
