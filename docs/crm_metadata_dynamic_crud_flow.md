# CRM Metadata Driven Dynamic Module Flow

## Purpose

This document describes how an application-level module is defined in the CRM service, published as metadata, loaded by the UI, displayed in navigation, and used to perform dynamic CRUD operations.

The design separates three concerns:

1. `catalog_module` defines a functional module that belongs to an application.
2. `meta_module` and `meta_module_version` define the executable metadata schema for a resource.
3. The UI consumes the published metadata and creates navigation and screens dynamically.

The runtime must still enforce IAM permissions, tenant isolation, field validation, and safe SQL identifier allow-lists.

## High level flow

```text
Admin configures application module and schema
        |
        v
catalog_application -> catalog_module
        |
        |  maps to one or more executable resources
        v
meta_module -> meta_module_version.schema_json -> publish
        |
        |  GET /metadata/bootstrap
        v
UI metadata bootstrap
        |
        |-- builds sidebar item
        |-- builds navigation route
        |-- builds rail item when enabled
        |-- builds bottom-bar item when enabled
        |-- checks authentication and permissions
        v
Dynamic module page
        |
        |  GET /dynamic/:moduleCode
        |  POST /dynamic/:moduleCode
        |  PUT /dynamic/:moduleCode/:id
        |  DELETE /dynamic/:moduleCode/:id
        v
Dynamic CRUD service
        |
        |-- resolves published metadata by module code
        |-- validates JWT, role, permission and scope
        |-- validates request against schema_json.fields
        |-- executes parameterized SQL against request.dbSchema
        v
Tenant data table
```

## Responsibilities by layer

| Layer | Main records or code | Responsibility |
| --- | --- | --- |
| Catalog | `catalog_application`, `catalog_module` | Defines which modules exist in an application and whether they are active or core. |
| Metadata | `meta_module`, `meta_module_version`, `meta_lov` | Defines the target table, API path, schema, fields, forms, grid, lookups and published version. |
| IAM | `iam_permission`, `iam_role`, `iam_role_permission`, `iam_user_role` | Determines whether the caller can see or mutate a module and which scope applies. |
| Bootstrap API | `GET /metadata/bootstrap` | Returns the published UI metadata needed to build navigation and screens. |
| UI navigation | `route_repository.dart`, navigation config and route definitions | Converts metadata into sidebar, route, rail and bottom-bar entries. |
| Dynamic CRUD | Proposed `/dynamic/:moduleCode` routes | Executes list, create, detail, update and delete operations from trusted metadata. |

## Metadata bootstrap response

The UI should fetch the bootstrap payload after authentication and whenever the metadata version changes.

```http
GET /metadata/bootstrap
Authorization: Bearer <access-token>
X-Tenant-Code: campus_demo
```

Example response:

```json
{
  "version": 12,
  "modules": [
    {
      "moduleCode": "student",
      "moduleName": "Students",
      "version": 1,
      "navigation": {
        "name": "students",
        "path": "/student",
        "pageType": "dynamic",
        "label": "Students",
        "localizationKey": "students",
        "icon": "person",
        "section": "Administration",
        "enabled": true,
        "requiresAuth": true,
        "showInSidebar": true,
        "showInRail": true,
        "showInBottomBar": false
      },
      "permissions": {
        "read": "student.read",
        "create": "student.create",
        "update": "student.update",
        "delete": "student.delete"
      }
    }
  ],
  "lovs": {
    "student_status": [
      { "code": "active", "label": "Active" },
      { "code": "inactive", "label": "Inactive" }
    ]
  }
}
```

The `modules` list should contain only modules that are active, published and visible to the current user. The server should preferably filter unauthorized modules. The UI must still hide or disable actions when the operation-level permission is absent.

## UI navigation schema example

The following is the requested UI navigation shape. It can be returned inside the bootstrap payload or transformed into the existing local route repository model.

```dart
{
  'name': 'modules',
  'path': '/metadata/modules',
  'pageType': 'modules',
  'label': 'Modules',
  'localizationKey': 'modules',
  'icon': 'oxf1f4',
  'section': 'Administration',
  'enabled': true,
  'requiresAuth': true,
  'showInSidebar': true,
  'showInRail': true,
  'showInBottomBar': false,
},
```

### Meaning of each field

| Field | Meaning |
| --- | --- |
| `name` | Stable client-side route or menu identifier. It should remain stable across label changes. |
| `path` | URL or application route. It must be unique within the client navigation tree. |
| `pageType` | Renderer key such as `modules`, `dynamic`, `form`, `grid` or `detail`. |
| `label` | Default display label. The client may replace it with the localized value. |
| `localizationKey` | Key used by the localization service. |
| `icon` | Icon identifier understood by the client icon registry. Validate or allow-list icons on the client. |
| `section` | Navigation group, for example `Administration`, `CRM` or `Reports`. |
| `enabled` | Allows the server or feature configuration to disable the entry without removing its definition. |
| `requiresAuth` | Indicates that the route requires an authenticated session. |
| `showInSidebar` | Adds the item to the full sidebar navigation. |
| `showInRail` | Adds the item to the compact rail navigation. |
| `showInBottomBar` | Adds the item to mobile or compact bottom navigation. |

## Navigation rendering flow

```text
App starts
  |
  +--> Load local shell routes
  |
  +--> Authenticate user
  |
  +--> GET /metadata/bootstrap
          |
          +--> Filter enabled modules
          +--> Filter modules allowed by IAM
          +--> Merge server routes with local route definitions
          +--> Group by section
          +--> Build sidebar where showInSidebar == true
          +--> Build rail where showInRail == true
          +--> Build bottom bar where showInBottomBar == true
          +--> Register dynamic route for each pageType == dynamic
  |
  +--> Render application shell
```

The client should distinguish between local shell routes and server-driven module routes. The server-driven list must not replace essential local routes such as login, settings, error pages or tenant selection.

## Example dynamic module schema

The navigation item identifies the page. The metadata schema identifies the fields and database target used by the page.

```json
{
  "moduleCode": "student",
  "moduleName": "Students",
  "schemaVersion": 1,
  "entity": "Student",
  "database": {
    "schema": "tenant_demo",
    "table": "crm_contact",
    "primaryKey": "contact_id"
  },
  "api": {
    "basePath": "/dynamic/student"
  },
  "grid": {
    "pageSize": 25,
    "defaultSort": { "field": "last_name", "direction": "asc" }
  },
  "fields": [
    {
      "name": "contact_id",
      "label": "ID",
      "type": "uuid",
      "widget": "hidden",
      "primaryKey": true,
      "readonly": true
    },
    {
      "name": "first_name",
      "label": "First name",
      "type": "string",
      "widget": "text",
      "required": { "value": true },
      "permissions": { "read": true, "create": true, "update": true }
    },
    {
      "name": "last_name",
      "label": "Last name",
      "type": "string",
      "widget": "text",
      "required": { "value": true },
      "permissions": { "read": true, "create": true, "update": true }
    },
    {
      "name": "email",
      "label": "Email",
      "type": "email",
      "widget": "email",
      "permissions": { "read": true, "create": true, "update": true }
    },
    {
      "name": "status",
      "label": "Status",
      "type": "string",
      "widget": "select",
      "lookup": { "lovType": "student_status" },
      "permissions": { "read": true, "create": true, "update": true }
    }
  ]
}
```

The schema should be stored in `meta_module_version.schema_json`. The module record should keep the trusted physical target:

```text
meta_module.module_code       = student
meta_module.schema_name       = tenant_demo
meta_module.table_name        = crm_contact
meta_module.current_version   = 1
meta_module_version.version_no = 1
meta_module_version.publication_status = published
```

The service should verify that `schema_json.database.table` matches `meta_module.table_name` and that the requested tenant schema is the schema selected by trusted request context. A request must not be allowed to override either value.

## Complete example data flow

### 1. Administrator publishes a module

```text
Admin UI
  |
  +--> POST /metadata/modules
  |       module_code = student
  |       table_name = crm_contact
  |       schema_json = student schema
  |
  +--> meta_module row created
  +--> meta_module_version row created as draft version 1
  |
  +--> POST /metadata/modules/student/publish
          |
          +--> draft version becomes published
          +--> meta_module.current_version becomes 1
          +--> metadata cache is invalidated
```

### 2. UI loads navigation

```text
Authenticated user opens the application
  |
  +--> GET /metadata/bootstrap
  |
  +--> API returns student navigation item and published schema summary
  |
  +--> Client checks:
          enabled == true
          requiresAuth == true and session exists
          student.read is present
  |
  +--> Client renders:
          Sidebar: Students
          Rail: Students
          Bottom bar: not shown because showInBottomBar == false
  |
  +--> User selects Students
          path = /student
          pageType = dynamic
```

### 3. UI loads the dynamic grid

```http
GET /dynamic/student?page=1&limit=25&sort=last_name.asc
Authorization: Bearer <access-token>
X-Tenant-Code: campus_demo
```

Server processing:

1. Authenticate the JWT and identify the control-plane user.
2. Resolve `request.dbSchema` from the trusted tenant context.
3. Resolve `student` to `meta_module`.
4. Load the single published `meta_module_version`.
5. Check `student.read` and the required application or tenant scope.
6. Read grid fields from the schema.
7. Validate filter and sort fields against the schema field allow-list.
8. Query the tenant-bound table with parameterized values.
9. Remove fields that the caller cannot read.
10. Return a stable paginated response.

Example response:

```json
{
  "data": [
    {
      "contact_id": "7c7d2b4e-6a01-4a7f-8a0b-000000000001",
      "first_name": "Asha",
      "last_name": "Rao",
      "email": "asha@example.test",
      "status": "active"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 1,
    "totalPages": 1
  },
  "meta": {
    "moduleCode": "student",
    "schemaVersion": 1
  }
}
```

### 4. UI creates a record

```http
POST /dynamic/student
Authorization: Bearer <access-token>
X-Tenant-Code: campus_demo
Content-Type: application/json
```

```json
{
  "first_name": "Asha",
  "last_name": "Rao",
  "email": "asha@example.test",
  "status": "active"
}
```

Server flow:

```text
Request body
  |
  +--> Resolve published schema
  +--> Check student.create
  +--> Reject unknown fields
  +--> Reject contact_id because it is readonly/server generated
  +--> Validate required fields and email type
  +--> Validate status against meta_lov(student_status)
  +--> Build INSERT using trusted table and column identifiers
  +--> Bind values as query parameters
  +--> Insert into tenant_demo.crm_contact
  +--> Write audit event
  +--> Return 201 response
```

### 5. UI updates a record

```http
PUT /dynamic/student/7c7d2b4e-6a01-4a7f-8a0b-000000000001
Authorization: Bearer <access-token>
X-Tenant-Code: campus_demo
Content-Type: application/json
```

The service repeats metadata resolution and IAM checks with `student.update`. It must constrain the update by both the primary key and tenant context. Fields marked `readonly` or `permissions.update == false` must not be updated.

### 6. UI deletes a record

```http
DELETE /dynamic/student/7c7d2b4e-6a01-4a7f-8a0b-000000000001
Authorization: Bearer <access-token>
X-Tenant-Code: campus_demo
```

The service requires `student.delete`, validates the identifier, applies tenant scope, performs the configured delete or soft-delete behavior, and writes an audit event.

## Recommended endpoint surface

```text
GET    /metadata/bootstrap
GET    /metadata/version
GET    /metadata/modules/:moduleCode
POST   /metadata/modules/:moduleCode/publish

GET    /dynamic/:moduleCode
POST   /dynamic/:moduleCode
GET    /dynamic/:moduleCode/:id
PUT    /dynamic/:moduleCode/:id
DELETE /dynamic/:moduleCode/:id
```

The existing `/metadata/*` endpoints are control-plane administration APIs. The `/dynamic/*` endpoints are runtime data APIs and should be implemented separately so metadata administration cannot be confused with business-record CRUD.

## Permission mapping

Recommended permission codes:

```text
student.read
student.create
student.update
student.delete
```

If permissions must remain in the existing `module.resource.action` convention, use a stable resource name:

```text
crm.student.read
crm.student.create
crm.student.update
crm.student.delete
```

The selected convention must be reflected consistently in:

- `iam_permission.permission_code`
- `iam_role_permission`
- route authorization metadata
- bootstrap filtering
- dynamic CRUD authorization
- UI action visibility

## Catalog module navigation schema

`catalog_module` now stores the UI navigation contract in namespaced
`navigation_*` columns. The prefix avoids a collision with the existing
business `catalog_module.name` field, while the API can map the columns to the
client's camelCase navigation object.

| Database column | UI field | Example |
| --- | --- | --- |
| `navigation_name` | `name` | `modules` |
| `navigation_path` | `path` | `/metadata/modules` |
| `navigation_page_type` | `pageType` | `modules` |
| `navigation_label` | `label` | `Modules` |
| `navigation_localization_key` | `localizationKey` | `modules` |
| `navigation_icon` | `icon` | `oxf1f4` |
| `navigation_section` | `section` | `Administration` |
| `navigation_enabled` | `enabled` | `true` |
| `navigation_requires_auth` | `requiresAuth` | `true` |
| `navigation_show_in_sidebar` | `showInSidebar` | `true` |
| `navigation_show_in_rail` | `showInRail` | `true` |
| `navigation_show_in_bottom_bar` | `showInBottomBar` | `false` |
| `navigation_sort_order` | `sortOrder` | `10` |

The schema also enforces:

- navigation names and paths are unique within an application;
- paths begin with `/`, do not begin with `//`, and contain no whitespace;
- page types are limited to the supported UI renderers;
- navigation sort order is non-negative;
- module activation and `navigation_enabled` are both required for bootstrap output.

Example database values:

```sql
UPDATE catalog_module m
SET navigation_name = 'modules',
    navigation_path = '/metadata/modules',
    navigation_page_type = 'modules',
    navigation_label = 'Modules',
    navigation_localization_key = 'modules',
    navigation_icon = 'oxf1f4',
    navigation_section = 'Administration',
    navigation_enabled = true,
    navigation_requires_auth = true,
    navigation_show_in_sidebar = true,
    navigation_show_in_rail = true,
    navigation_show_in_bottom_bar = false,
    navigation_sort_order = 10
WHERE m.module_code = 'settings'
  AND EXISTS (
      SELECT 1
      FROM catalog_application a
      WHERE a.application_id = m.application_id
        AND a.application_code = 'campus'
  );
```

Example API mapping:

```ts
{
  name: row.navigation_name,
  path: row.navigation_path,
  pageType: row.navigation_page_type,
  label: row.navigation_label ?? row.name,
  localizationKey: row.navigation_localization_key,
  icon: row.navigation_icon,
  section: row.navigation_section,
  enabled: row.navigation_enabled && row.is_active,
  requiresAuth: row.navigation_requires_auth,
  showInSidebar: row.navigation_show_in_sidebar,
  showInRail: row.navigation_show_in_rail,
  showInBottomBar: row.navigation_show_in_bottom_bar,
  sortOrder: row.navigation_sort_order,
}
```

For a production control-plane module, use the same columns on a dedicated
control-plane catalog application rather than reusing a product module such as
`campus.settings`. The SQL above is only a concrete example of the mapping.

## Safety rules

1. Never accept the physical schema, table or column identifiers directly from the request.
2. Resolve identifiers from an active metadata record and validate them against PostgreSQL catalog information.
3. Use parameterized values for all user input.
4. Bind every query to the trusted tenant schema from `request.dbSchema`.
5. Authorize before reading or mutating business data.
6. Use only one published schema version per module.
7. Treat published schema versions as immutable; create a new version for changes.
8. Apply field-level read, create and update permissions before validation and response mapping.
9. Validate lookup values through `meta_lov` or another trusted lookup source.
10. Audit all create, update and delete operations.

## Current implementation findings

The repository already contains the foundational SQL and some metadata routes, but the complete dynamic flow is not wired yet:

- `catalog_module` exists for application-level module catalogue data.
- `meta_module` and `meta_module_version` exist for metadata identity and versioned schema JSON.
- `ModuleSchemaValidator` validates the basic schema shape.
- `admin-auth` provides route-level JWT and IAM authorization hooks.
- `metadata/MetadataService.ts` currently contains `Not implemented` placeholders for bootstrap, module schema, publishing and LOV operations.
- A registered generic `/dynamic/:moduleCode` CRUD router/service was not found in the current route registration.
- The client route repository already has a navigation model that can represent `name`, `path`, `pageType`, visibility flags and authentication requirements.

## Implementation sequence

1. Implement `MetadataService.getMetadataBootstrap` and return only active, published, authorized modules.
2. Define the canonical navigation metadata contract and map it into the client route repository.
3. Implement metadata publish and cache invalidation.
4. Add a `DynamicCrudService` with a shared metadata resolver.
5. Register `DynamicModuleRoutes` in `src/routes/index.ts`.
6. Add field, lookup, pagination, sorting and filtering validation.
7. Integrate IAM permissions and scope checks for every CRUD operation.
8. Add audit events and consistent error responses.
9. Add integration tests for tenant isolation, unauthorized navigation, unknown fields, readonly fields, version publishing and SQL-injection attempts.

