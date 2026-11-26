import os
import zipfile
from xml.sax.saxutils import escape

OUT = os.path.abspath('docs/crm_metadata_dynamic_crud_design.docx')
os.makedirs(os.path.dirname(OUT), exist_ok=True)

def p(text='', style=None):
    sty = f'<w:pPr><w:pStyle w:val="{style}"/></w:pPr>' if style else ''
    return f'<w:p>{sty}<w:r><w:t xml:space="preserve">{escape(text)}</w:t></w:r></w:p>'

def rich(label, text):
    return f'<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>{escape(label)}</w:t></w:r><w:r><w:t xml:space="preserve">{escape(text)}</w:t></w:r></w:p>'

def code(text):
    parts = []
    for line in text.splitlines() or ['']:
        parts.append(f'<w:p><w:pPr><w:ind w:left="360" w:right="360"/><w:shd w:fill="F3F6F8"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">{escape(line)}</w:t></w:r></w:p>')
    return ''.join(parts)

def table(headers, rows, widths=None):
    widths = widths or [1800] * len(headers)
    grid = ''.join(f'<w:gridCol w:w="{w}"/>' for w in widths)
    def cell(txt, header=False):
        fill = '1F4E79' if header else 'FFFFFF'
        color = 'FFFFFF' if header else '1F1F1F'
        return f'<w:tc><w:tcPr><w:shd w:fill="{fill}"/><w:tcMar><w:top w:w="90" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar></w:tcPr><w:p><w:r><w:rPr><w:b w:val="{str(header).lower()}"/><w:color w:val="{color}"/></w:rPr><w:t>{escape(str(txt))}</w:t></w:r></w:p></w:tc>'
    rows_xml = '<w:tr>' + ''.join(cell(h, True) for h in headers) + '</w:tr>'
    for row in rows:
        rows_xml += '<w:tr>' + ''.join(cell(x) for x in row) + '</w:tr>'
    return f'<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D9D9D9"/><w:left w:val="single" w:sz="4" w:color="D9D9D9"/><w:bottom w:val="single" w:sz="4" w:color="D9D9D9"/><w:right w:val="single" w:sz="4" w:color="D9D9D9"/><w:insideH w:val="single" w:sz="4" w:color="D9D9D9"/><w:insideV w:val="single" w:sz="4" w:color="D9D9D9"/></w:tblBorders></w:tblPr><w:tblGrid>{grid}</w:tblGrid>{rows_xml}</w:tbl>'

body = []
body += [p('CRM Metadata Driven Dynamic CRUD Design', 'Title'), p('Review of catalog, IAM, metadata modules and proposed application flow'), p('Purpose', 'Heading1')]
body += [p('This document reviews the CRM service SQL modules and the current TypeScript implementation for application-level modules, metadata schemas, roles and permissions. It describes how a published metadata schema can drive generic CRUD operations while preserving database safety, tenant isolation and IAM authorization.'), rich('Conclusion: ', 'The database model is a good foundation, but the runtime path is incomplete. catalog_module identifies a sellable application module; meta_module identifies a metadata-driven CRUD resource; meta_module_version holds the versioned schema. The metadata service and bootstrap endpoints are currently placeholders, and a generic CRUD router/service is not yet registered.')]
body += [p('1 Architecture at a glance', 'Heading1')]
body += [table(['Layer', 'Current responsibility', 'Key records / code'], [
    ['Catalog', 'Application and functional module catalogue; dependencies; features; tenant role templates.', 'catalog_application, catalog_module, catalog_feature, catalog_tenant_role_template'],
    ['IAM', 'Control-plane users, roles, permissions, grants and scope checks.', 'iam_app_user, iam_role, iam_permission, iam_role_permission, iam_user_role'],
    ['Metadata control plane', 'Metadata identity, target table and immutable published schema versions.', 'meta_module, meta_module_version, meta_lov'],
    ['Runtime CRUD', 'Proposed generic router resolves metadata_id/module_code, validates input, authorizes and executes safe SQL.', 'New dynamic CRUD route/service'],
], [1500, 3100, 2500])]
body += [p('2 What the current scripts define', 'Heading1')]
body += [rich('Catalog module: ', 'catalog_module.module_id is the application-level module identity. It belongs to catalog_application and is used for product composition, dependencies and entitlement features. It is not the schema version identifier.'), rich('Metadata module: ', 'meta_module.module_id is a separate metadata identity. It stores module_code, schema_name, table_name, api_base_path and current_version. meta_module_version.module_id references it.'), rich('Schema version: ', 'meta_module_version.schema_json is JSONB and is intended to describe entity, table, primary key, fields, UI and API metadata. Versions are created as drafts, then published and archived through database triggers.'), rich('IAM: ', 'iam_permission uses module.resource.action codes. Existing route metadata such as catalog.module.read is checked by admin-auth. The dynamic route should use a predictable resource permission such as crm_account.read or a dedicated dynamic permission namespace.')]
body += [p('3 Sample records for an application module', 'Heading1')]
body += [p('The following is illustrative data. UUIDs are shortened for readability; production values are generated by PostgreSQL.')]
body += [table(['Record', 'Sample value', 'Purpose'], [
    ['catalog_application', 'application_code = campus\nname = Campus Suite', 'Product boundary and tenancy model'],
    ['catalog_module', 'module_code = student\napplication_id = campus', 'Functional module sold or enabled in the application'],
    ['meta_module', 'module_code = student\ntable_name = crm_contact\ncurrent_version = 1', 'Metadata-driven resource identity and physical target'],
    ['meta_module_version', 'module_id = student\nversion_no = 1\npublication_status = published', 'Active schema used by the runtime'],
    ['iam_permission', 'permission_code = student.read\npermission_code = student.create', 'Allowed operations for the caller'],
    ['iam_role_permission', 'role_code = application_admin\npermission_code = student.create', 'Role-to-permission assignment'],
], [1800, 3100, 2700])]
body += [p('4 Example schema_json', 'Heading1')]
body += [p('A published schema should be treated as executable configuration. It must be validated before publication and must never be allowed to introduce arbitrary SQL identifiers or operations.')]
body += [code('''{
  "entity": "Student",
  "title": "Students",
  "database": {"schema": "tenant_demo", "table": "crm_contact", "primaryKey": "contact_id"},
  "api": {"basePath": "/dynamic/student"},
  "fields": [
    {"name": "contact_id", "label": "ID", "type": "uuid", "widget": "hidden", "primaryKey": true, "readonly": true},
    {"name": "first_name", "label": "First name", "type": "string", "widget": "text", "required": {"value": true}},
    {"name": "last_name", "label": "Last name", "type": "string", "widget": "text", "required": {"value": true}},
    {"name": "email", "label": "Email", "type": "email", "widget": "email"},
    {"name": "status", "label": "Status", "type": "string", "widget": "select", "lookup": {"lovType": "student_status"}}
  ]
}''')]
body += [p('5 Data flow diagram', 'Heading1')]
body += [p('The flow below is the recommended runtime sequence for GET, POST, PUT and DELETE. The same metadata resolution and authorization steps apply to every operation.')]
body += [code('''User interface / API client
        |
        |  POST /dynamic/student  { first_name, last_name, email }
        v
Fastify dynamic CRUD router
        |
        |-- authenticate JWT and resolve request.dbSchema
        |-- resolve module_code -> meta_module.module_id
        |-- load published meta_module_version.schema_json
        |-- authorize IAM permission: student.create + scope
        |-- validate fields, types, required rules and lookup values
        |-- whitelist schema/table/columns; build parameterized SQL
        v
Tenant database schema / table: tenant_demo.crm_contact
        |
        |  INSERT ... RETURNING contact_id, first_name, last_name, email
        v
Audit / response mapper
        |
        +--> 201 { data: { contact_id, first_name, last_name, email } }''')]
body += [p('6 Detailed sample POST flow', 'Heading1')]
body += [table(['Step', 'Input or check', 'Expected result'], [
    ['1 Request', 'POST /dynamic/student with tenant context and JWT.', 'Fastify receives request and request.dbSchema is set by the tenant header/context.'],
    ['2 Resolve', 'module_code = student; query active meta_module and published version.', 'Table crm_contact and version 1 schema are loaded. Cache by module_code + version when safe.'],
    ['3 Authenticate', 'JWT identifies app_user; IAM resolves role, permission and scope.', 'Caller must have student.create (or mapped resource.create) for the application/tenant scope.'],
    ['4 Validate', 'Allow only fields in schema_json.fields; apply type, required, nullable, lookup and field permissions.', 'Unknown fields rejected; read-only and server-owned fields ignored or rejected.'],
    ['5 Execute', 'Use a query builder or Sequelize model bound to request.dbSchema; identifiers come only from trusted metadata.', 'Parameterized INSERT executes against the tenant table.'],
    ['6 Respond', 'Map output using field read permissions and schema ordering.', 'Return a stable API envelope and audit event.'],
], [900, 3100, 3600])]
body += [p('7 Recommended route surface', 'Heading1')]
body += [code('''GET    /dynamic/:moduleCode              list rows
POST   /dynamic/:moduleCode              create row
GET    /dynamic/:moduleCode/:id          get row
PUT    /dynamic/:moduleCode/:id          update row
DELETE /dynamic/:moduleCode/:id          delete row
GET    /metadata/bootstrap                published module summaries and LOVs
POST   /metadata/modules/:moduleCode/publish  publish next immutable version''')]
body += [p('The generic CRUD route should be registered in routes/index.ts. The existing metadata routes are control-plane administration endpoints; they should remain separate from runtime data-plane CRUD routes.')]
body += [p('8 Security and correctness rules', 'Heading1')]
body += [table(['Rule', 'Why it matters'], [
    ['Never accept table, schema or column names directly from the request.', 'Prevents SQL injection through identifiers. Resolve them from an active metadata record and enforce an allow-list.'],
    ['Only one published version per module.', 'The SQL trigger already enforces this lifecycle; the service should publish by explicit status transition.'],
    ['Bind every query to request.dbSchema and tenant scope.', 'Prevents cross-tenant access in pooled or schema-based tenancy.'],
    ['Authorize before querying or mutating business data.', 'Avoids leaking resource existence and keeps IAM as the policy source.'],
    ['Separate catalog_module_id from meta_module_id.', 'They represent different concerns: product capability versus executable schema. Add an explicit mapping if one catalog module owns one or more metadata resources.'],
    ['Treat published versions as immutable.', 'The database trigger intends this; service update paths should not expose arbitrary edits to a published version.'],
    ['Use audit events for create, update and delete.', 'The IAM and audit modules provide the control-plane foundation for traceability.'],
], [2600, 5000])]
body += [p('9 Review findings and implementation backlog', 'Heading1')]
body += [table(['Priority', 'Finding', 'Suggested action'], [
    ['Blocker', 'MetadataService methods are TODO and throw Not implemented.', 'Implement bootstrap, module CRUD, version listing, publish and LOV operations using the existing meta models and validator.'],
    ['Blocker', 'No dynamic CRUD router/service was found in the registered routes.', 'Add DynamicModuleRoutes and a DynamicCrudService with shared metadata resolution, validation, authorization and query execution.'],
    ['High', 'ModuleSchemaValidator checks shape but does not fully validate database ownership, SQL-safe identifiers, type allow-list or field-to-table mapping.', 'Extend validation and verify schema_json.database matches meta_module schema_name/table_name and the physical table definition.'],
    ['High', 'Metadata route permissions use metadata.metadata.* but iam_permission.allowed module values shown in iam.sql do not include metadata.', 'Add a metadata permission module/resource convention or align route config with an existing permitted module.'],
    ['Medium', 'meta.sql starts with SET search_path TO test_cpanel and includes destructive DROP TABLE statements.', 'Use migration-safe deployment rules; prohibit DROP in production migration paths unless explicitly versioned and reviewed.'],
    ['Medium', 'Generated SQL parser appears MySQL-oriented while CRM SQL is PostgreSQL-oriented.', 'Do not use the generator parser as the metadata runtime source without PostgreSQL-aware parsing or catalog introspection.'],
], [900, 3300, 3400])]
body += [p('10 Proposed implementation sequence', 'Heading1')]
body += [p('1. Finish metadata administration and publish lifecycle. 2. Add a metadata resolver with cache invalidation on publish. 3. Add a dynamic CRUD service using trusted identifiers and parameterized values. 4. Integrate IAM permission and scope checks. 5. Add audit logging, pagination, filtering and field-level response masking. 6. Add integration tests for tenant isolation, version transitions, forbidden fields, SQL injection attempts and concurrent publish requests.')]
body += [p('Appendix Sources Reviewed', 'Heading1')]
body += [p('services/crm_service/sql/modules/catalog.sql\nservices/crm_service/sql/modules/iam.sql\nservices/crm_service/sql/modules/meta.sql\nservices/crm_service/src/utils/moduleSchemaValidator.ts\nservices/crm_service/src/services/meta/module/ModuleService.ts\nservices/crm_service/src/services/meta/module_version/ModuleVersionService.ts\nservices/crm_service/src/services/metadata/MetadataService.ts\nservices/crm_service/src/routes/metadata/metadata.router.ts\nservices/crm_service/src/plugins/admin-auth.ts\nservices/crm_service/src/routes/index.ts')]

document_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>{''.join(body)}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>'''
styles_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="21"/><w:color w:val="222222"/></w:rPr><w:pPr><w:spacing w:after="120" w:line="270" w:lineRule="auto"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="36"/><w:color w:val="000000"/></w:rPr><w:pPr><w:spacing w:after="180"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="Heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="28"/><w:color w:val="000000"/></w:rPr><w:pPr><w:spacing w:before="240" w:after="120"/><w:keepNext/></w:pPr></w:style></w:styles>'''
content_types = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'''
rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'''
doc_rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'''

with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('[Content_Types].xml', content_types)
    z.writestr('_rels/.rels', rels)
    z.writestr('word/document.xml', document_xml)
    z.writestr('word/styles.xml', styles_xml)
    z.writestr('word/_rels/document.xml.rels', doc_rels)
print(OUT)
