# Validation and production hardening checklist

The milestone now includes a database-backed `Client` adapter, hosted login/consent interaction pages, interaction-bound TOTP challenge, a PKCE browser demo, tenant IAM UI calls and Docker bootstrap services. It has **not** been compiled or executed against PostgreSQL in this environment because dependency installation timed out. Treat the archive as an implementation sample until the checks below pass in your environment.

## Build and protocol tests

1. Run `npm install` and `npm run build` with Node 22.12+; resolve any oidc-provider v9 type/API differences.
2. Start PostgreSQL, run `npm run db:migrate`, `npm run keys:generate`, `npm run db:seed-demo`, then `npm run dev`.
3. Open `/demo` and verify login, consent, callback, UserInfo, tenant users/roles, MFA enrollment, MFA challenge and logout.
4. Test dynamic client lookup from `auth_iam.oauth_clients`: active client succeeds; suspended/revoked client fails; public client has no secret; confidential client secret validates only through provider's client authentication.
5. Test authorization code + PKCE S256 positive/negative cases, exact redirect URI matching, state/nonce, refresh-token issuance/rotation/reuse, token revocation, JWKS rotation, logout and introspection.
6. Verify the Fastify `@fastify/middie` bridge preserves provider cookies, redirects, request bodies and error responses under the production reverse proxy.
7. Test access-token middleware rejects ID Tokens, expired tokens, wrong issuer, unknown `kid`, wrong token type and malformed bearer headers.

## Tenant and platform security

8. Bootstrap the first platform super-admin through `docs/bootstrap-platform-admin.sql` after verifying the identity and email.
9. Test platform role separation and tenant A/B cross-tenant denial for every admin endpoint.
10. Test the OAuth client tenant binding: a client registered to tenant A must not authenticate a user against tenant B by changing the hostname.
11. Apply PostgreSQL grants; test that the runtime DB role cannot read tenant B or `auth_iam` directly outside intended service queries. Schema separation alone is not a security boundary.
12. Add last-tenant-owner protection, role ownership checks, strict policy validation and full audit events.

## Remaining production work

13. Implement invitation acceptance, email verification, password reset and email delivery; the invitation API currently creates a hashed token but does not complete the acceptance lifecycle.
14. Require recent re-authentication for MFA enrollment/removal; add recovery codes, factor removal, step-up policy and audit.
15. Complete outbound tenant SSO callback orchestration with state, nonce, PKCE, issuer validation, JIT provisioning and account-linking policy. Link only by `(issuer, subject)`, never email alone.
16. Replace development encryption/signing keys with KMS/HSM envelope encryption and key rotation. Keep retired public JWKs published until all tokens signed by the old private key expire.
17. Replace in-memory rate limits with a distributed store; add account lockout/risk controls, trusted proxy and host allowlist, CSRF controls for BFF routes, CSP and security headers.
18. Backups, restore drills, audit retention, incident response and independent security review/penetration test.

## Current demo limitations

- The HTML demo stores its short-lived access token in `sessionStorage` solely to make the protocol flow inspectable. Production Flutter Web must use a same-origin BFF with HttpOnly cookies and server-side refresh-token custody.
- The first platform super-admin is an out-of-band SQL bootstrap task.
- MFA enrollment is authenticated but does not yet enforce recent re-authentication.
- Outbound SSO connection storage exists; the full provider callback/account-linking flow is not implemented.
- No PostgreSQL integration suite or OIDC conformance suite has been run yet.
