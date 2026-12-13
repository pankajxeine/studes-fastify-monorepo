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
