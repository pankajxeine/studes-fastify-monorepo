
import fs from 'node:fs'
import path from 'node:path'

type Options = {
  service: string
  module?: string
  output?: string
  applicationName: string
  applicationCode?: string
  subtitle?: string
  description?: string
  industryCode: string
  baseDomain: string
  dryRun: boolean
}

type ModuleSeed = {
  code: string
  name: string
  tables: string[]
}

type CatalogModuleSeed = {
  code: string
  name: string
  categoryCode: string
  categoryName: string
  sortOrder: number
}

function usage(): never {
  console.log(`Usage:
  npm run catalog:seed:gen -- [options]

Generates an application-centric PostgreSQL catalog seed.

Generation hierarchy:
  catalog_application
    -> catalog_module_category (one per SQL file)
      -> catalog_module (one per CREATE TABLE)
        -> catalog_module_navigation (one per module)

Options:
  --service <name>              Service directory under services/
                                (default: crm_service)

  --application-name <name>     Required SaaS application name
  --application-code <code>     Application code (default: derived from name)

  --module <name>               Generate one SQL module/category file only
  --out <file>                  Output SQL file

  --subtitle <text>             Category description
  --description <text>          Application description

  --industry-code <code>        Platform industry code (default: technology)
  --base-domain <domain>        Application base domain (default: example.com)

  --dry-run                     Print discovered structure without writing SQL
  --help, -h                    Show this help

Examples:

  npm run catalog:seed:gen -- \\
    --service crm_service \\
    --application-name "Business Management"

  npm run catalog:seed:gen -- \\
    --service crm_service \\
    --application-name "Business Management" \\
    --application-code business_management \\
    --industry-code technology \\
    --base-domain example.com

  npm run catalog:seed:gen -- \\
    --service crm_service \\
    --application-name "CRM" \\
    --module crm
`)
  process.exit(0)
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    service: 'crm_service',
    applicationName: '',
    industryCode: 'technology',
    baseDomain: 'example.com',
    dryRun: false
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--service') options.service = argv[++index] ?? ''
    else if (arg === '--module') options.module = argv[++index]
    else if (arg === '--out') options.output = argv[++index]
    else if (arg === '--application-name') {
      options.applicationName = argv[++index] ?? ''
    } else if (arg === '--application-code') {
      options.applicationCode = argv[++index]
    } else if (arg === '--subtitle') {
      options.subtitle = argv[++index]
    } else if (arg === '--description') {
      options.description = argv[++index]
    } else if (arg === '--industry-code') {
      options.industryCode = argv[++index] ?? ''
    } else if (arg === '--base-domain') {
      options.baseDomain = argv[++index] ?? ''
    } else if (arg === '--dry-run') {
      options.dryRun = true
    } else if (arg === '--help' || arg === '-h') {
      usage()
    } else {
      throw new Error(`Unknown option: ${arg}`)
    }
  }

  if (!options.service) {
    throw new Error('--service requires a directory name')
  }

  if (path.basename(options.service) !== options.service) {
    throw new Error('--service must be a directory name under services/')
  }

  if (!options.applicationName.trim()) {
    throw new Error('--application-name is required')
  }

  if (!options.industryCode) {
    throw new Error('--industry-code cannot be empty')
  }

  if (!options.baseDomain) {
    throw new Error('--base-domain cannot be empty')
  }

  const derivedCode = code(options.applicationName)

  options.applicationCode = code(
    options.applicationCode || derivedCode
  )

  if (!options.applicationCode) {
    throw new Error('Invalid application code')
  }

  if (options.module && !code(options.module)) {
    throw new Error('Invalid --module value')
  }

  return options
}

function sqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`
}

function code(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function title(value: string): string {
  return value
    .split('_')
    .filter(Boolean)
    .map(part => `${part[0].toUpperCase()}${part.slice(1)}`)
    .join(' ')
}

function tablesFromSql(sql: string): string[] {
  const names = new Set<string>()

  const pattern =
    /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:(?:[A-Za-z_][A-Za-z0-9_]*)\s*\.\s*)?"?([A-Za-z_][A-Za-z0-9_]*)"?/gi

  for (const match of sql.matchAll(pattern)) {
    names.add(match[1].toLowerCase())
  }

  return [...names].sort((a, b) => a.localeCompare(b))
}

function discoverModules(
  serviceDir: string,
  selected?: string
): ModuleSeed[] {
  const modulesDir = path.join(serviceDir, 'sql', 'modules')

  const files = fs
    .readdirSync(modulesDir)
    .filter(file => file.toLowerCase().endsWith('.sql'))
    .filter(
      file =>
        !selected ||
        code(path.basename(file, path.extname(file))) === code(selected)
    )
    .sort((a, b) => a.localeCompare(b))

  return files
    .map(file => {
      const moduleCode = code(
        path.basename(file, path.extname(file))
      )

      const tables = tablesFromSql(
        fs.readFileSync(path.join(modulesDir, file), 'utf8')
      )

      return {
        code: moduleCode,
        name: title(moduleCode),
        tables
      }
    })
    .filter(module => module.tables.length > 0)
}

function childModuleCode(
  tableName: string,
  parentCode: string
): string {
  const prefix = `${parentCode}_`

  return tableName.startsWith(prefix)
    ? tableName.slice(prefix.length)
    : tableName
}

function discoverCatalogModules(
  modules: ModuleSeed[]
): CatalogModuleSeed[] {
  const result: CatalogModuleSeed[] = []
  const seenCodes = new Map<string, string>()

  for (const category of modules) {
    for (const [index, tableName] of category.tables.entries()) {
      const moduleCode = code(
        childModuleCode(tableName, category.code)
      )

      if (!moduleCode) {
        throw new Error(
          `Could not derive module code from table: ${tableName}`
        )
      }

      const previousCategory = seenCodes.get(moduleCode)

      if (previousCategory) {
        throw new Error(
          `Duplicate module code "${moduleCode}" found in categories ` +
          `"${previousCategory}" and "${category.code}". ` +
          'Module codes must be unique within an application.'
        )
      }

      seenCodes.set(moduleCode, category.code)

      result.push({
        code: moduleCode,
        name: title(moduleCode),
        categoryCode: category.code,
        categoryName: category.name,
        sortOrder: (index + 1) * 10
      })
    }
  }

  return result
}

function renderApplicationSeed(options: Options): string[] {
  const applicationCode = options.applicationCode!
  const applicationName = options.applicationName.trim()

  const description =
    options.description ??
    `${applicationName} SaaS application`

  return [
    '-- ============================================================',
    '-- 1. REGISTER APPLICATION',
    '-- Application is created only once for all SQL module files.',
    '-- ============================================================',
    '',
    'DO $catalog_seed$',
    'DECLARE',
    '    v_industry_code core.code;',
    'BEGIN',
    '    SELECT industry_code',
    '      INTO v_industry_code',
    '      FROM platform_industry',
    `     WHERE industry_code = ${sqlString(options.industryCode)};`,
    '',
    '    IF NOT FOUND THEN',
    `        RAISE EXCEPTION 'Industry code % does not exist', ${sqlString(options.industryCode)};`,
    '    END IF;',
    '',
    '    INSERT INTO catalog_application (',
    '        application_code,',
    '        name,',
    '        description,',
    '        industry_code,',
    '        base_domain,',
    '        is_active',
    '    )',
    '    VALUES (',
    `        ${sqlString(applicationCode)},`,
    `        ${sqlString(applicationName)},`,
    `        ${sqlString(description)},`,
    '        v_industry_code,',
    `        ${sqlString(options.baseDomain)},`,
    '        true',
    '    )',
    '    ON CONFLICT (application_code) DO UPDATE SET',
    '        name = EXCLUDED.name,',
    '        description = EXCLUDED.description,',
    '        industry_code = EXCLUDED.industry_code,',
    '        base_domain = EXCLUDED.base_domain,',
    '        is_active = EXCLUDED.is_active,',
    '        updated_at = now();',
    'END;',
    '$catalog_seed$;',
    ''
  ]
}

function renderCategorySeed(
  category: ModuleSeed,
  options: Options
): string[] {
  const categoryDescription =
    options.subtitle ?? `${category.name} modules`

  return [
    `-- Category: ${category.name}`,
    '',
    'INSERT INTO catalog_module_category (',
    '    application_id,',
    '    category_code,',
    '    name,',
    '    description,',
    '    icon,',
    '    sort_order,',
    '    is_active',
    ')',
    'SELECT',
    '    a.application_id,',
    `    ${sqlString(category.code)},`,
    `    ${sqlString(category.name)},`,
    `    ${sqlString(categoryDescription)},`,
    "    'folder',",
    '    10,',
    '    true',
    'FROM catalog_application a',
    `WHERE a.application_code = ${sqlString(options.applicationCode!)}`,
    'ON CONFLICT (application_id, category_code) DO UPDATE SET',
    '    name = EXCLUDED.name,',
    '    description = EXCLUDED.description,',
    '    icon = EXCLUDED.icon,',
    '    is_active = EXCLUDED.is_active,',
    '    updated_at = now();',
    ''
  ]
}

function renderModuleSeed(
  module: CatalogModuleSeed,
  options: Options
): string[] {
  const moduleDescription =
    `${module.name} data and operations`

  return [
    `-- Module: ${module.name}`,
    '',
    'INSERT INTO catalog_module (',
    '    application_id,',
    '    category_id,',
    '    module_code,',
    '    name,',
    '    description,',
    '    is_core,',
    '    is_active,',
    '    sort_order',
    ')',
    'SELECT',
    '    a.application_id,',
    '    c.category_id,',
    `    ${sqlString(module.code)},`,
    `    ${sqlString(module.name)},`,
    `    ${sqlString(moduleDescription)},`,
    '    false,',
    '    true,',
    `    ${module.sortOrder}`,
    'FROM catalog_application a',
    'JOIN catalog_module_category c',
    '  ON c.application_id = a.application_id',
    ` AND c.category_code = ${sqlString(module.categoryCode)}`,
    `WHERE a.application_code = ${sqlString(options.applicationCode!)}`,
    'ON CONFLICT (application_id, module_code) DO UPDATE SET',
    '    category_id = EXCLUDED.category_id,',
    '    name = EXCLUDED.name,',
    '    description = EXCLUDED.description,',
    '    is_active = EXCLUDED.is_active,',
    '    sort_order = EXCLUDED.sort_order,',
    '    updated_at = now();',
    ''
  ]
}

function renderNavigationSeed(
  module: CatalogModuleSeed,
  options: Options
): string[] {
  const navigationCode = module.code
  const navigationLabel = module.name
  const navigationPath = `/${module.code}`

  return [
    `-- Navigation: ${module.name}`,
    '',
    'INSERT INTO catalog_module_navigation (',
    '    application_id,',
    '    module_id,',
    '    navigation_code,',
    '    label,',
    '    localization_key,',
    '    path,',
    '    page_type,',
    '    section_code,',
    '    sort_order,',
    '    is_enabled,',
    '    requires_auth',
    ')',
    'SELECT',
    '    m.application_id,',
    '    m.module_id,',
    `    ${sqlString(navigationCode)},`,
    `    ${sqlString(navigationLabel)},`,
    `    ${sqlString(navigationCode)},`,
    `    ${sqlString(navigationPath)},`,
    "    'dynamic',",
    `    ${sqlString(module.categoryCode)},`,
    `    ${module.sortOrder},`,
    '    true,',
    '    true',
    'FROM catalog_module m',
    'JOIN catalog_application a',
    '  ON a.application_id = m.application_id',
    `WHERE a.application_code = ${sqlString(options.applicationCode!)}`,
    `  AND m.module_code = ${sqlString(module.code)}`,
    'ON CONFLICT (module_id, navigation_code) DO UPDATE SET',
    '    label = EXCLUDED.label,',
    '    localization_key = EXCLUDED.localization_key,',
    '    path = EXCLUDED.path,',
    '    page_type = EXCLUDED.page_type,',
    '    section_code = EXCLUDED.section_code,',
    '    sort_order = EXCLUDED.sort_order,',
    '    is_enabled = EXCLUDED.is_enabled,',
    '    requires_auth = EXCLUDED.requires_auth,',
    '    updated_at = now();',
    ''
  ]
}

function renderSeed(
  modules: ModuleSeed[],
  options: Options
): string {
  const catalogModules = discoverCatalogModules(modules)

  const lines: string[] = [
    '-- ============================================================',
    '-- GENERATED APPLICATION CATALOG SEED',
    '-- Generated by generate-catalog-seed.ts',
    '-- Idempotent PostgreSQL seed',
    '-- ============================================================',
    '',
    'BEGIN;',
    '',
    'SET search_path TO test_cpanel;',
    ''
  ]

  // 1. Application
  lines.push(...renderApplicationSeed(options))

  // 2. Categories
  lines.push(
    '-- ============================================================',
    '-- 2. REGISTER APPLICATION CATEGORIES',
    '-- ============================================================',
    ''
  )

  for (const category of modules) {
    lines.push(...renderCategorySeed(category, options))
  }

  // 3. Modules
  lines.push(
    '-- ============================================================',
    '-- 3. REGISTER APPLICATION MODULES',
    '-- ============================================================',
    ''
  )

  for (const module of catalogModules) {
    lines.push(...renderModuleSeed(module, options))
  }

  // 4. Navigation
  lines.push(
    '-- ============================================================',
    '-- 4. REGISTER MODULE NAVIGATION',
    '-- One default navigation entry per catalog module.',
    '-- ============================================================',
    ''
  )

  for (const module of catalogModules) {
    lines.push(...renderNavigationSeed(module, options))
  }

  lines.push(
    'COMMIT;',
    ''
  )

  return lines.join('\n')
}

function main(): void {
  const options = parseArgs(process.argv.slice(2))

  const serviceDir = path.resolve(
    process.cwd(),
    'services',
    options.service
  )

  const modulesDir = path.join(
    serviceDir,
    'sql',
    'modules'
  )

  if (!fs.existsSync(modulesDir)) {
    throw new Error(
      `SQL modules directory not found: ${modulesDir}`
    )
  }

  const modules = discoverModules(
    serviceDir,
    options.module
  )

  if (modules.length === 0) {
    throw new Error(
      'No SQL module files containing CREATE TABLE were found'
    )
  }

  const catalogModules = discoverCatalogModules(modules)

  console.log('')
  console.log('Application catalog generation')
  console.log('--------------------------------')
  console.log(`Application : ${options.applicationName}`)
  console.log(`App code    : ${options.applicationCode}`)
  console.log(`Service     : ${options.service}`)
  console.log(`Categories  : ${modules.length}`)
  console.log(`Modules     : ${catalogModules.length}`)
  console.log('')

  for (const category of modules) {
    const categoryModules = catalogModules.filter(
      item => item.categoryCode === category.code
    )

    console.log(
      `- ${category.name} (${category.code})`
    )

    for (const module of categoryModules) {
      console.log(`    -> ${module.name} (${module.code})`)
    }
  }

  if (options.dryRun) {
    console.log('')
    console.log('Dry run completed. No files written.')
    return
  }

  const output = path.resolve(
    process.cwd(),
    options.output ??
    path.join(
      'services',
      options.service,
      'sql',
      'seed',
      'generated_catalog_seed.sql'
    )
  )

  const sql = renderSeed(modules, options)

  fs.mkdirSync(path.dirname(output), {
    recursive: true
  })

  fs.writeFileSync(output, sql, 'utf8')

  console.log('')
  console.log(`Generated SQL: ${output}`)
}

try {
  main()
} catch (error) {
  console.error(
    error instanceof Error ? error.message : error
  )

  process.exitCode = 1
}
