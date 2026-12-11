# Keycloak authentication and CRM authorization

Keycloak authenticates the Flutter user. The CRM API validates the bearer
token locally with Keycloak's JWKS endpoint, maps the token `sub` to
`iam_app_user.keycloak_user_id`, and then checks CRM IAM roles and permissions
from PostgreSQL.

## Request workflow

```mermaid
sequenceDiagram
    participant UI as Flutter app
    participant KC as Keycloak
    participant API as CRM Fastify API
    participant JWKS as Keycloak JWKS
    participant DB as CRM PostgreSQL IAM

    UI->>KC: POST token endpoint (username/password)
    KC-->>UI: access_token (JWT)
    UI->>API: API request + Authorization: Bearer JWT
    API->>JWKS: Fetch signing key by JWT kid
    JWKS-->>API: RSA public key (cached by jwks-rsa)
    API->>API: Verify RS256, issuer, audience, exp
    API->>DB: Find active user by keycloak_user_id = JWT.sub
    DB-->>API: app_user_id
    API->>DB: iam_fn_user_has_permission(app_user_id, route permission, scope)
    DB-->>API: allowed / denied
    API-->>UI: Resource response or 401/403
```

## CRM configuration

`services/crm_service/.env`:

```env
KEYCLOAK_ISSUER=http://localhost:8080/realms/saas
# Internal URL used by the CRM container to fetch signing keys.
KEYCLOAK_JWKS_URL=http://keycloak:8080/realms/saas/protocol/openid-connect/certs
KEYCLOAK_CLIENT_ID=crm-service
KEYCLOAK_AUDIENCE=crm-service
```

The issuer must match the JWT `iss` claim exactly. The JWKS URL may be an
internal Docker URL, but the issuer must remain the URL used by the Flutter
client and contained in the token.

## Keycloak client configuration

The imported `saas` realm should contain:

```json
{
  "clientId": "saas-web",
  "publicClient": true,
  "standardFlowEnabled": true,
  "directAccessGrantsEnabled": true,
  "protocol": "openid-connect"
}
```

The `saas-web` client should also have an audience mapper that adds
`crm-service` to the access token audience. The CRM service client is bearer
only:

```json
{
  "clientId": "crm-service",
  "bearerOnly": true,
  "standardFlowEnabled": false
}
```

The current Flutter implementation uses Keycloak's password token flow for
local development. For production, prefer Authorization Code + PKCE and keep
direct grants disabled.

## IAM user link

The Keycloak `sub` claim must be linked to exactly one active CRM IAM user:

```sql
UPDATE test_cpanel.iam_app_user
   SET sso_provider = 'keycloak',
       sso_subject = '<keycloak-subject>',
       keycloak_user_id = '<keycloak-subject>'
 WHERE email = 'user@example.com';
```

The `keycloak_user_id` column has a unique partial index. A token whose subject
is not linked to an active IAM user is rejected with `401`.

## Example request

```http
GET http://localhost:3020/account
Authorization: Bearer eyJ...
x-domain-app: crm
x-domain-slug: test_cpanel
```

Routes declare their required permission in Fastify route config:

```ts
app.get('/account', {
  config: { adminPermission: 'crm.account.read' },
}, handler)
```

The permission is evaluated by the database function
`iam_fn_user_has_permission`, including active role grants, expiration, and
scope inheritance. Keycloak roles are used for identity-provider claims only;
CRM application permissions remain controlled by CRM IAM.

## Start locally

```powershell
docker compose up -d keycloak
npm.cmd -w services/crm_service run dev
```

Use the Flutter app's Keycloak URL `http://localhost:8080` and send the
resulting access token to the CRM API.
