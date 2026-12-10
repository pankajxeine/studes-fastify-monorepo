# Generator CLI reference

Run these commands from the repository root after installing dependencies with `npm install`.

## Run the complete generation pipeline

Command: `npm run generate:all -- [options]`

This command runs the three generators in dependency order for one service:

```text
SQL modules
   -> Sequelize entities
   -> OpenAPI YAML specifications
   -> Fastify types, controllers, services and routes
   -> Postman collections
```

| Option                | Purpose                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `--service <name>`    | Service directory under `services/`. Defaults to `school_service`.                                   |
| `--schema <name>`     | PostgreSQL/Sequelize schema passed to entity generation.                                             |
| `--enums <file>`      | Optional shared SQL enum file passed to OpenAPI generation.                                          |
| `--skip-service`      | Do not generate service implementation files.                                                        |
| `--overwrite-service` | Replace existing service implementations intentionally. By default, existing services are preserved. |
| `--dry-run`           | Validate inputs and print the planned commands without writing files.                                |
| `--help`, `-h`        | Print usage and options.                                                                             |

Examples:

```bash
# Generate all artifacts for crm_service
npm run generate:all -- --service crm_service

# Generate all artifacts using a named database schema
npm run generate:all -- --service school_service --schema public

# Use a shared enum SQL file
npm run generate:all -- --service crm_service --enums services/crm_service/sql/enums.sql

# Preview the complete pipeline without changing files
npm run generate:all -- --service crm_service --dry-run

# Explicitly regenerate service implementations
npm run generate:all -- --service crm_service --overwrite-service
```

The combined generator is implemented in `scripts/generator/generate-all.ts`. Existing `*Service.ts` files are protected by default because they may contain custom business behavior. Types, controllers, OpenAPI files, routes, and Postman collections continue to follow the behavior of their individual generators.

The Postman step writes `postman/crm_service.postman_collection.json` and `postman/school_service.postman_collection.json` from the generated routes and OpenAPI request schemas.

## Generate catalog seed SQL from SQL modules

Command: `npm run catalog:seed:gen -- [options]`

The catalog seed generator treats each SQL file under `<service>/sql/modules` as a parent module:

```text
crm.sql
  -> catalog_application: crm
  -> catalog_module_category: crm
  -> CREATE TABLE crm_*: catalog_module rows
```

The generated SQL is idempotent and uses `ON CONFLICT` updates. It does not assign metadata IDs; catalog modules remain independent from metadata schema registration.

| Option                      | Purpose                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `--service <name>`          | Service directory under `services/`. Defaults to `crm_service`.                                                         |
| `--module <name>`           | Generate one parent SQL module only.                                                                                    |
| `--out <file>`              | Output SQL file. Defaults to `services/<service>/sql/seed/generated_catalog_seed.sql`.                                  |
| `--application-name <text>` | Override the application name when `--module` selects one parent module.                                                |
| `--subtitle <text>`         | Category description/subtitle.                                                                                          |
| `--description <text>`      | Application and child module description fallback.                                                                      |
| `--industry-code <code>`    | Preferred `platform_industry.industry_code`; defaults to `technology`, then falls back to the first available industry. |
| `--base-domain <domain>`    | Application base-domain suffix. Defaults to `example.com`.                                                              |
| `--dry-run`                 | Discover parent modules and tables without writing SQL.                                                                 |

Examples:

```bash
# Generate catalog seed SQL for every SQL module
npm run catalog:seed:gen -- --service crm_service

# Generate only the CRM application/category/modules
npm run catalog:seed:gen -- --service crm_service --module crm \
  --application-name "CRM" \
  --subtitle "Customer relationship management" \
  --description "CRM accounts, contacts and sales operations"

# Preview the discovered parent modules and child tables
npm run catalog:seed:gen -- --service crm_service --dry-run
```

## Generate Fastify code from OpenAPI files

Command: `npm run openapi:gen -- [options]`

With no options, the generator scans `services/*` and processes every OpenAPI file it finds in each service's `openapi`, `api`, or `src/services` directory tree.

| Option                | Purpose                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `--out <service-dir>` | Limit generation to one service directory, such as `services/school_service`.                        |
| `--module <name>`     | Within `--out`, generate only the module whose spec filename or path matches the name.               |
| `--spec-dir <dir>`    | Within `--out`, discover specs only inside this directory and its subdirectories.                    |
| `--skip-service`      | Generate types, controllers, and routes without writing service implementation files.                |
| `--overwrite-service` | Replace existing service implementation files. Without this option, existing services are preserved. |
| `--routes-only`       | Generate router files and the root route index without rewriting types, controllers, or services.    |
| `--dry-run`           | List matched spec files without writing generated files.                                             |
| `--help`, `-h`        | Print usage and options.                                                                             |

Use `--module` or `--spec-dir` with `--out`. These two scope options cannot be combined.

Examples:

```bash
# Generate from every service's OpenAPI specs
npm run openapi:gen:all

# openapi:gen is also global by default
npm run openapi:gen

# Generate all specs for one service
npm run openapi:gen -- --out services/school_service

# Generate only org_building within school_service
npm run openapi:gen -- --out services/school_service --module org_building

# Generate only specs found in one API folder
npm run openapi:gen -- --out services/school_service --spec-dir services/school_service/src/services/org/org_building/api

# Preview the specs selected by a module filter
npm run openapi:gen -- --out services/school_service --module org_building --dry-run

# Generate a selected module without service implementation files
npm run openapi:gen -- --out services/school_service --module org_building --skip-service

# Intentionally replace existing service implementations
npm run openapi:gen -- --out services/school_service --overwrite-service

# Refresh every router and the root route index for one service only
npm run openapi:gen -- --out services/school_service --routes-only

# Print the full option list
npm run openapi:gen -- --help
```

The generator writes TypeScript types, controllers, route handlers, and (unless `--skip-service` is set) service implementation files beside the matching specs. Existing service implementation files are preserved unless `--overwrite-service` is supplied. Routers follow the service grouping, for example `src/services/org/org_building` maps to `src/routes/org/org_building.router.ts`. It updates the root `src/routes/index.ts`; a scoped run keeps registrations for existing router files. Use `--routes-only` to refresh routes without rewriting the other generated files.

## Generate OpenAPI YAML from SQL

Command: `npm run openapi:sql -- [options]`

To generate YAML for every table module in a service's `sql/modules` directory, use `npm run openapi:sql:all`. It skips SQL files without `CREATE TABLE` statements. The default service is `school_service`.

| Option                   | Purpose                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `--sql <file>`           | Required SQL schema file.                                                                                   |
| `--service <name>`       | Required service group under `src/services`.                                                                |
| `--out <service-dir>`    | Required service root directory.                                                                            |
| `--enums <file>`         | Optional SQL file containing enum definitions. Defaults to `enums.sql` beside the schema file when present. |
| `--reference-sql <file>` | Optional SQL file to scan for deferred `ALTER TABLE ... FOREIGN KEY` constraints. Repeatable.               |
| `--table <name>`         | Generate only the named table. Without it, generate specs for every parsed table.                           |
| `--help`, `-h`           | Print usage and options.                                                                                    |

Examples:

```bash
# Generate specs for all tables in the organization SQL module
npm run openapi:sql -- --sql services/school_service/sql/modules/org.sql --service org --out services/school_service

# Generate specs for every table module in school_service/sql/modules
npm run openapi:sql:all -- --service school_service

# Regenerate only org_building
npm run openapi:sql -- --sql services/school_service/sql/modules/org.sql --service org --out services/school_service --table org_building

# Supply enum definitions from a separate file
npm run openapi:sql -- --sql path/to/schema.sql --enums path/to/enums.sql --service org --out services/school_service

# Include deferred foreign-key constraints from a separate SQL file
npm run openapi:sql -- --sql path/to/schema.sql --reference-sql path/to/deferred_fks.sql --service org --out services/school_service

# Print usage
npm run openapi:sql -- --help
```

Generated schemas retain each foreign-key target as `x-reference` on the source column and list the table's references in the root `x-sql-references` extension. The service template uses the model's `belongsTo` associations in GET list and detail queries.

Generated files are written under `<service-dir>/src/services/<service>/<table>/api/<table>.openapi.yaml`.

## Generate Sequelize entities from SQL

Command: `npm run entities:gen -- [options]`

| Option            | Purpose                                                                |
| ----------------- | ---------------------------------------------------------------------- |
| `--sql <file>`    | Required SQL schema file to parse.                                     |
| `--out <dir>`     | Required directory where entity folders and index files are generated. |
| `--schema <name>` | Optional Sequelize schema name added to generated models.              |
| `--dry-run`       | Parse the SQL and list tables without writing files.                   |
| `--help`, `-h`    | Print usage and options.                                               |

Examples:

```bash
# Create entities for all SQL modules
npm run entities:gen:all -- --service school_service
# Preview table discovery
npm run entities:gen -- --sql services/school_service/sql/modules/org.sql --out services/school_service/src/entities --dry-run

# Generate entities for the SQL schema
npm run entities:gen -- --sql services/school_service/sql/modules/org.sql --out services/school_service/src/entities

# Generate models that use a named PostgreSQL schema
npm run entities:gen -- --sql path/to/schema.sql --out services/example/src/entities --schema public

# Print usage
npm run entities:gen -- --help
```
