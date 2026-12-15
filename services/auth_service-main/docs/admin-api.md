# Platform-admin and tenant-admin APIs

All admin routes require a valid bearer access token. `sub` is the global user UUID. Platform routes check `auth_iam.platform_user_role`; tenant routes first resolve an active `iam.tenant_membership`, then check tenant-local RBAC in the trusted tenant schema.

## Platform administration

| Method | Route | Permission |
|---|---|---|
| GET | `/v1/platform/tenants` | `platform.tenants.read` |
| POST | `/v1/platform/users/:userId/roles` | `platform.platform_admins.manage` |
| POST | `/v1/platform/tenants/:tenantId/owners` | `platform.tenants.manage` |
| GET | `/v1/platform/audit` | `platform.audit.read` |

Initial platform roles and permissions are seeded by migration 004. Provision the first platform super-admin out of band using the controlled SQL example in `bootstrap-platform-admin.sql` after verifying the identity and email. Never expose unauthenticated self-service platform admin enrollment.

## Tenant administration

Tenant and application context are supplied as `x-tenant-id` and `x-application-id` in this starter API. These values are selectors only, not proof of access: the API always verifies the authenticated `sub` has an active membership and derives the schema from `iam.tenant_authorization_policy`.

| Method | Route | Tenant permission |
|---|---|---|
| GET | `/v1/tenant-admin/users` | `iam.users.read` |
| POST | `/v1/tenant-admin/users` | `iam.users.invite` |
| PATCH | `/v1/tenant-admin/users/:authUserId/disable` | `iam.users.update` |
| GET | `/v1/tenant-admin/roles` | `iam.roles.read` |
| POST | `/v1/tenant-admin/roles` | `iam.roles.create` |
| POST | `/v1/tenant-admin/roles/:roleId/permissions/:permissionId` | `iam.permissions.manage` |
| POST | `/v1/tenant-admin/permissions` | `iam.permissions.manage` |
| POST | `/v1/tenant-admin/roles/:roleId/users/:authUserId` | `iam.roles.assign` |
| GET | `/v1/tenant-admin/policies` | `iam.policies.read` |
| PUT | `/v1/tenant-admin/policies` | `iam.policies.manage` |

## Required tenant permission seed

Provision these permission codes into each tenant's `iam_permission` and assign them to tenant admin roles:
- `iam.users.read`, `iam.users.invite`, `iam.users.update`
- `iam.roles.read`, `iam.roles.create`, `iam.roles.assign`
- `iam.permissions.manage`
- `iam.policies.read`, `iam.policies.manage`

The API starter has no public endpoint that can grant a tenant administrator role to itself. Assign the first tenant owner during tenant onboarding through a trusted platform provisioning workflow.

## Security notes / remaining production hardening

- Add rate limiting and audit events to all admin routes.
- Enforce separation of duties and prevent removal of the last tenant owner.
- Restrict policy syntax and validate resource patterns; a tenant policy must not override platform deny rules.
- Complete invitation acceptance and email delivery. `POST /v1/tenant-admin/invitations` creates a hashed, expiring invitation and returns a one-time token for a trusted mail worker.
- Validate route parameters and enforce tenant ownership on all referenced role/user IDs (role assignment should verify the role belongs to the tenant).
- Use DB roles and RLS/privileges; schema separation alone is not a security boundary when the app connects as a superuser.
- Configure trusted proxy before trusting client IP or host.

The first tenant owner is provisioned by a platform operator using `/v1/platform/tenants/:tenantId/owners` after the tenant schema/template has been provisioned. This creates the central membership and tenant-local user/tenant_admin role assignment transactionally in the shared PostgreSQL database.
