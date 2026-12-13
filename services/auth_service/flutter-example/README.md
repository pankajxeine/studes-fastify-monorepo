# Flutter Web + Fastify Authorization Server

## Recommended browser architecture

```text
Flutter Web (your go_router + flutter_bloc app)
        | same-origin /bff/* requests + HttpOnly cookie
        v
Fastify BFF (confidential client; server-side refresh token)
        | Authorization Code + PKCE
        v
Fastify Identity Service (OIDC issuer)
        | signed access token / UserInfo
        v
CRM / school / ecommerce APIs (tenant membership + permissions)
```

The included `/demo` browser app is a runnable protocol walkthrough, not a production Flutter token-storage pattern. It demonstrates discovery, PKCE, hosted login, MFA step, consent, callback and tenant-admin API calls. See `docs/ui-flow.md`.

## Flutter screens / route flow

Use routes similar to:

- `/login` — branded “Continue” screen; call `GET /bff/discovery` to get application/tenant branding and public sign-in URL.
- `/auth/callback` — handled by the BFF, not by a Flutter page containing client secrets.
- `/workspace/select` — only show tenants returned by the authenticated user's membership API.
- `/dashboard` — load bootstrap data (application, navigation, feature access) after BFF session validation.
- `/settings/users` and `/settings/roles` — tenant-admin APIs; hide UI actions based on permissions, but enforce every permission again on the server.

## BFF contract to implement in your Fastify app

| Route | Behavior |
|---|---|
| `GET /bff/discovery` | Resolve current host to application + tenant; return public tenant branding and login start URL. |
| `GET /bff/login` | Create state, nonce and PKCE verifier server-side; set short-lived transaction cookie; redirect to `/oauth/auth`. |
| `GET /bff/callback` | Validate state, exchange code at `/oauth/token`, validate ID token nonce, store refresh token server-side, issue HttpOnly session cookie. |
| `GET /bff/session` | Return safe user profile and active application/tenant context. |
| `POST /bff/tenant/switch` | Validate active membership for requested tenant before rotating tenant-bound BFF session. |
| `POST /bff/logout` | Revoke refresh token, clear server session and cookie, then optionally redirect to OIDC logout. |

The BFF must be a confidential client whose secret is held only in server environment/KMS. Flutter Web is never a confidential client.

## Flutter repository example

A small repository can remain framework-independent; use it from a `SessionBloc` or `AuthBloc` and let the BFF own OAuth tokens:

```dart
class AuthRepository {
  AuthRepository(this.client, this.baseUri);
  final http.Client client;
  final Uri baseUri;

  Future<Map<String, dynamic>> discover() async {
    final response = await client.get(baseUri.resolve('/bff/discovery'));
    if (response.statusCode != 200) {
      throw Exception('Tenant discovery failed');
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>?> currentSession() async {
    final response = await client.get(baseUri.resolve('/bff/session'));
    if (response.statusCode == 401) return null;
    if (response.statusCode != 200) {
      throw Exception('Session validation failed');
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  // Start OAuth using a top-level browser navigation to the same-origin BFF.
  // The BFF, not Flutter, creates state/nonce/verifier and exchanges the code.
  String get loginStartPath => '/bff/login';
}
```

Imports for this snippet: `dart:convert` and `package:http/http.dart` (use your configured same-origin base URL and credentials policy). On Flutter Web, the login button can perform a same-tab redirect to `Uri.base.resolve('/bff/login')`; keep the callback route on the same origin and let the BFF handle the query parameters. On web, ensure your deployment serves the BFF under the same origin as Flutter and forwards cookies. For cross-origin BFF deployments, explicitly configure allowed origins and credentials; do not use wildcard CORS with cookies.

## After login

1. `SessionBloc` calls `currentSession()`.
2. Fetch application + tenant bootstrap data using the session cookie.
3. Store only non-secret profile and navigation data in your global state.
4. Load `catalog_module -> navigation -> surface` and render the correct sidebar/rail based on tenant permissions.
5. On every API request, the Fastify API validates the access token/session and resolves the tenant schema from the trusted membership registry. `X-Tenant-ID` is a selector, never proof of access.

Never store access/refresh tokens in `localStorage`, `sessionStorage`, Flutter assets, `--dart-define`, or source control in a production browser app.
