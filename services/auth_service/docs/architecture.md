# Architecture decisions

## Ownership

- `auth_iam`: global identity, credentials, MFA, sessions, signing keys, OAuth clients/artifacts, application and tenant registry, outbound SSO configuration.
- `iam`: application-level membership and shared permission catalog.
- `tenant_<id>`: tenant profile, local roles, role permissions, local policies and business data.

A single PostgreSQL database is acceptable for an initial deployment, provided schemas have separate owners/roles and the auth service does not expose unrestricted SQL. Separate database roles and least-privilege grants are mandatory. For stronger blast-radius isolation, move the auth control plane to a separate database later without changing UUID-based service contracts.

## Identity vs membership

`auth_iam.users` is the global person. `iam.tenant_membership` is the application/tenant authorization relationship. `tenant_x.iam_user` is the tenant's local profile and status. A tenant admin can manage tenant profile/roles/policies only through tenant-scoped APIs; cannot modify global password, email verification, MFA, external identity links, sessions, signing keys or another tenant.

## Client onboarding

Create two OAuth clients for a tenant:
- Public browser/mobile client: no secret, PKCE S256 required.
- Confidential server/BFF client: secret generated once, SHA-256 verifier stored for independent verification/audit and authenticated-encrypted secret stored for the OIDC protocol engine to validate client authentication. The secret is returned once only.

The PostgreSQL `Client` adapter resolves active client metadata lazily from `auth_iam.oauth_clients`; after registry changes, clear the provider's client cache. Protect the encryption key separately from the database. In production use KMS envelope encryption or `private_key_jwt` rather than a long-lived shared secret where practical. Rotate previously issued secrets if they were created before the encrypted-secret column existed.

## Tenant domain resolution

Only verified hostnames map to tenants. Normalize hostnames and enforce unique ownership. Trust `Host`/forwarded host only behind known reverse proxies; otherwise an attacker may spoof tenant context. The service uses a trusted registry to resolve schema names; never interpolate client-supplied schema names.

The OAuth client is bound to its application and tenant. The login/consent interaction checks that the verified hostname maps to the same application/tenant as the requesting client. The access token carries `app_id` and `tenant_id`; tenant APIs reject mismatched selectors and independently check active membership and tenant-local permissions.

## OIDC

Use `oidc-provider` as the protocol engine rather than implementing OAuth/OIDC token, code, PKCE, nonce, discovery or JWKS logic by hand. The repository supplies the provider adapter, DB-backed client lookup, Authorization Code + PKCE, hosted login/consent interaction, JWT access-token format and refresh-token rotation configuration. Pin exact versions and run conformance/integration tests before production.

## MFA

TOTP secrets are encrypted at rest. Enrollment requires an authenticated access token and verifies the first code before setting `verified_at`; add recent re-authentication before production. Login uses a short-lived pending challenge bound to the OIDC interaction UID. Do not accept a user ID alone as proof of an MFA challenge. Add recovery codes, rate limits and audit events.

## SSO

Outbound SSO means each tenant can configure its own external OIDC provider. Persist issuer, client ID, encrypted secret, scopes and verified issuer metadata. Link identities by issuer+subject. Do not auto-link by email. Complete authorization callback, state/nonce, PKCE, JIT provisioning policy and account linking before production.


## JWT access-token contract

The OIDC provider is configured with `formats.AccessToken = 'jwt'` and RS256
signing. Access tokens are OAuth access tokens (`typ: at+jwt`), not ID tokens.
The provider is configured with the active private JWK for signing and retained
retired public JWKs for verification. The OIDC provider's JWKS endpoint must
publish only the public projection; verify this over HTTP after deployment.
Retain retired public keys until the maximum lifetime of tokens signed by them
has elapsed.

`AccessTokenClaimsService` adds a compact identity/workspace snapshot:
`email`, `email_verified`, `name`, `app_id` (legacy), `application_id`,
`application_code`, `application_name`, and, for tenant-bound clients,
`tenant_id`, `tenant_code`, `tenant_slug`, `tenant_name`, and
`membership_id`. The OIDC provider supplies the standard `sub`, `iss`,
`exp`, `iat`, `client_id`, and `scope` claims.

Tenant-bound user tokens are issued only when the user and tenant are active
and the user has an active `iam.tenant_membership` row for the exact
application/tenant pair. Client-credentials tokens have application/tenant
context but no end-user membership claims.

These claims are a signed snapshot, not a replacement for authorization.
Resource APIs must validate signature, issuer, expiry, token type and their
own audience, then re-check current membership and tenant-local permissions
for sensitive/data access. Do not put mutable tenant role/permission lists
into long-lived tokens. Email and name are readable by token holders; include
only claims that clients and APIs actually need.
