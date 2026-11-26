# IAM Catalog Review And Sample Assignments

## Scope

This review covers:

- `services/crm_service/sql/modules/iam.sql`
- `services/crm_service/sql/modules/catalog.sql`
- `services/crm_service/sql/seed/iam_seed.sql`
- `services/crm_service/sql/seed/catalog_seed.sql`
- the missing `iam_user_role` sample assignments

## Current design

The current scripts intentionally separate reusable authorization definitions from environment-specific identity assignments:

```text
iam_app_user
      |
      +--> iam_user_role -- role_code --> iam_role
                                  |
                                  +--> iam_role_permission --> iam_permission

catalog_application
      |
      +--> catalog_module
      +--> catalog_feature
      +--> catalog_tenant_role_template
```

`iam_seed.sql` creates roles, permissions, role-permission mappings and segregation-of-duties conflicts. It does not create users or rows in `iam_user_role`. That is a safe default for a shared or production-like seed because user assignments depend on the environment, tenant, application and identity provider.

## Sample assignment seed

The following separate script adds repeatable local/demo assignments:

[iam_user_role_seed.sql](../services/crm_service/sql/seed/iam_user_role_seed.sql)

It creates five demo identities:

| Username | User type | Role | Scope | Purpose |
| --- | --- | --- | --- | --- |
| `crm.demo.admin` | staff | `super_admin` | global, 30 days | Bootstrap administrator. MFA is enabled. |
| `crm.demo.catalog` | staff | `catalog_manager` | Campus application | Catalog and commerce administration within one application. |
| `crm.demo.support` | staff | `support_agent` | Campus application | Support read/create/update scenario without privileged MFA. |
| `crm.demo.auditor` | staff | `auditor_readonly` | global, 90 days | Read-only audit and operational review. MFA is enabled. |
| `crm.demo.access-api` | service | `access_api_service` | global | Service identity for access and usage APIs. Tokens are provisioned separately. |

The script is idempotent by username and by active user-role scope. It uses `catalog_application.application_code = 'campus'` for application-scoped grants and relies on the existing IAM triggers to validate:

- role is active;
- role allows the requested scope;
- user type is allowed by the role;
- MFA is enabled when required;
- grant duration does not exceed `max_grant_days`;
- application scope exists;
- self-granting is not used;
- segregation-of-duties conflicts are not violated.

## Run order

For a local database, run the seed files in this order after the module DDL:

```text
catalog_seed.sql
iam_seed.sql
iam_user_role_seed.sql
```

The IAM seed generates the baseline permissions for existing API tables. The user-role seed must run after both IAM definitions and the catalog application rows because the application-scoped grants reference `catalog_application`.

## Permission model for application modules

The current IAM permission format is:

```text
<module>.<resource>.<action>
```

Examples already represented by the seed include:

```text
crm.contact.read
crm.contact.create
crm.contact.update
crm.contact.delete
catalog.application.read
catalog.application.manage
```

This works well for resource-level authorization. For a metadata-driven module, the recommended mapping is either:

```text
crm.student.read
crm.student.create
crm.student.update
crm.student.delete
```

or, if the resource is physically a CRM table and the UI module is only an alias:

```text
crm.contact.read
crm.contact.create
crm.contact.update
crm.contact.delete
```

Choose one canonical mapping and store it in the metadata schema or module mapping. Do not derive permission names from untrusted request input.

## Field-level access review

The current IAM schema provides table/resource-level permissions through `iam_permission`, `iam_role_permission` and `iam_user_role`. It does not provide a database table that maps a role to a field.

The metadata schema can describe field behavior with values such as:

```json
{
  "name": "email",
  "type": "email",
  "permissions": {
    "read": true,
    "create": true,
    "update": true
  }
}
```

Those booleans are module-wide policy. They cannot express that:

- a support agent may read `email`;
- a sales executive may update `email`;
- an auditor may read the field but not export it;
- a finance role must not see a sensitive field;
- two roles have different visibility for the same field.

### Recommended enhancement

Add a role-field policy table in the metadata or IAM module. A normalized option is:

```sql
CREATE TABLE iam_role_field_permission (
    role_field_permission_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role_code core.code NOT NULL REFERENCES iam_role(role_code) ON DELETE CASCADE,
    permission_code core.code NOT NULL REFERENCES iam_permission(permission_code) ON DELETE CASCADE,
    field_name varchar(100) NOT NULL,
    can_read boolean NOT NULL DEFAULT false,
    can_create boolean NOT NULL DEFAULT false,
    can_update boolean NOT NULL DEFAULT false,
    can_export boolean NOT NULL DEFAULT false,
    masking_policy varchar(30),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (role_code, permission_code, field_name)
);
```

Recommended runtime precedence:

```text
field policy for role + permission
        > module schema field default
        > deny by default for sensitive fields
```

The dynamic CRUD service should apply the policy twice:

1. before INSERT/UPDATE, to reject or remove fields the caller cannot write;
2. after SELECT, to remove or mask fields the caller cannot read or export.

An alternative is to store permission codes directly on each field:

```json
{
  "name": "email",
  "readPermission": "crm.contact.email.read",
  "updatePermission": "crm.contact.email.update",
  "maskingPolicy": "email_partial"
}
```

That is simpler to deploy but couples metadata schema versions to IAM permission catalogue rows. The normalized table is more flexible for role changes and access reviews.

## Findings and improvements

### 1. Keep user-role assignments out of the base IAM seed

This is already the correct direction. A base seed should not assign powerful roles to real identities. The new demo seed is separate and clearly marked for local development and tests.

### 2. Add `metadata` to the permission module allow-list

The metadata routes use permissions such as `metadata.metadata.read`, `metadata.metadata.create`, `metadata.metadata.update` and `metadata.metadata.delete`. The `iam_permission` module check in `iam.sql` currently lists modules such as `catalog`, `crm`, and `reporting`, but not `metadata`.

This creates a contract mismatch: metadata route configuration can request a permission code that the database constraint may reject. Choose one fix:

- add `metadata` to `ck_permission_module`; or
- map metadata administration to `iam`, `catalog` or `platform` and update the route config consistently.

The clearer option is to add `metadata` as a first-class control-plane module.

### 3. Validate dynamic module permissions explicitly

The generated baseline permission query derives permissions from physical table names. Metadata-driven modules may use a friendly module code such as `student` while the target table is `crm_contact`. Add an explicit mapping rather than relying on naming conventions.

Suggested metadata fields:

```text
read_permission_code
create_permission_code
update_permission_code
delete_permission_code
```

Each code should reference `iam_permission.permission_code`, or be validated against it before publishing a metadata version.

### 4. Restrict sensitive permission grants

The seed correctly marks some resources and actions as sensitive and flags actions such as purge, impersonate, refund, override and publish for MFA. Continue this pattern for metadata-driven fields and ensure `export` is treated separately from `read` for sensitive data.

### 5. Tighten permission action coverage

The generated baseline currently creates CRUD permissions for discovered tables. It does not automatically create `export`, `approve`, `publish`, `manage`, `self` or `purge` permissions. Those actions should remain explicit because they carry business meaning, but the seed should document which resources require them so new modules do not silently miss an action.

### 6. Improve role conflict symmetry

`iam_role_conflict` enforces `role_code_a < role_code_b`, which is good for uniqueness. Add a matching functional or canonical-order insert helper if conflicts are created by an API, so callers cannot receive avoidable constraint errors when they provide the pair in reverse order.

### 7. Add an active grant check to operational queries

`iam_fn_user_has_permission` correctly checks `valid_from`, `valid_to`, `revoked_at`, user status and role status. Application code should call this function or the equivalent authorization service for every request rather than trusting role names or stale token claims alone. Revoking a role already ends open sessions through the trigger, which is a good safety measure.

### 8. Revisit scope resolution for application modules

The scope hierarchy treats tenant grants as covering application, branch and territory context. This is useful for data-plane access, but a metadata-driven module should also verify that the target `catalog_application` is the application associated with the current tenant. IAM permission alone should not grant access to a module from another application.

### 9. Make service identities narrower

The sample `access_api_service` role is intentionally small in the existing seed. Keep service users on explicit permission lists and use expiring, revocable API tokens. Never put token hashes, secrets or raw credentials in SQL seed files.

## Recommended tests

```text
1. Demo admin receives global super_admin permissions for only 30 days.
2. Catalog manager can manage Campus application scope but not another application.
3. Support agent receives support permissions but cannot create catalog or billing data.
4. Auditor can read but cannot update or delete.
5. A role requiring MFA cannot be granted to a user without MFA enrollment.
6. A service role cannot be granted to a staff user.
7. A revoked grant ends open sessions and removes effective permissions.
8. A dynamic module cannot use a table or field outside its published metadata allow-list.
9. Sensitive fields are masked or omitted for roles without field-level read/export access.
10. A conflicting role pair is rejected by the SoD trigger.
```
