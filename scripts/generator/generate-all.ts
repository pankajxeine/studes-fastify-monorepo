import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

type Options = {
  service: string
  schema?: string
  enumsFile?: string
  dryRun: boolean
  skipService: boolean
  overwriteService: boolean
}

function usage(): never {
  console.log(`Usage:
  npm run generate:all -- [options]

Runs, in order:
  1. SQL -> Sequelize entities
  2. SQL -> OpenAPI YAML
  3. OpenAPI YAML -> Fastify types, controllers, services and routes

Options:
  --service <name>       Service directory under services/ (default: school_service)
  --schema <name>        Sequelize schema name passed to the entity generator
  --enums <file>         Optional shared SQL enum file for OpenAPI generation
  --skip-service         Do not generate service implementations
  --overwrite-service    Replace existing service implementations intentionally
  --dry-run              Validate inputs and print the planned steps only
  --help, -h             Show this help

Example:
  npm run generate:all -- --service crm_service
`)
  process.exit(0)
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    service: 'school_service',
    dryRun: false,
    skipService: false,
    overwriteService: false
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--service') options.service = argv[++index] ?? ''
    else if (arg === '--schema') options.schema = argv[++index]
    else if (arg === '--enums') options.enumsFile = argv[++index]
    else if (arg === '--skip-service') options.skipService = true
    else if (arg === '--overwrite-service') options.overwriteService = true
    else if (arg === '--dry-run') options.dryRun = true
    else if (arg === '--help' || arg === '-h') usage()
    else throw new Error(`Unknown option: ${arg}`)
  }

  if (!options.service) throw new Error('--service requires a service directory name')
  if (path.basename(options.service) !== options.service) {
    throw new Error('--service must be a directory name under services/')
  }
  if (options.skipService && options.overwriteService) {
    throw new Error('--skip-service and --overwrite-service cannot be used together')
  }

  return options
}

function runStep(
  label: string,
  tsxCliPath: string,
  scriptPath: string,
  args: string[],
  dryRun: boolean
) {
  const command = [scriptPath, ...args].map((value) => JSON.stringify(value)).join(' ')
  console.log(`\n[${label}] ${dryRun ? 'Would run' : 'Running'}: node ${tsxCliPath} ${command}`)
  if (dryRun) return

  execFileSync(process.execPath, [tsxCliPath, scriptPath, ...args], {
    cwd: process.cwd(),
    stdio: 'inherit'
  })
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const rootDir = process.cwd()
  const serviceDir = path.resolve(rootDir, 'services', options.service)
  const modulesDir = path.join(serviceDir, 'sql', 'modules')
  const tsxCliPath = path.resolve(rootDir, 'node_modules', 'tsx', 'dist', 'cli.mjs')

  const entityGenerator = path.resolve(rootDir, 'scripts', 'generate-all-sequelize-entities.ts')
  const openApiSqlGenerator = path.resolve(rootDir, 'scripts', 'generate-all-openapi-from-sql.ts')
  const fastifyGenerator = path.resolve(rootDir, 'scripts', 'generate-openapi.ts')
  const postmanGenerator = path.resolve(rootDir, 'scripts', 'generate-postman-collections.js')

  for (const requiredPath of [
    serviceDir,
    modulesDir,
    tsxCliPath,
    entityGenerator,
    openApiSqlGenerator,
    fastifyGenerator,
    postmanGenerator
  ]) {
    if (!fs.existsSync(requiredPath)) {
      throw new Error(`Required generator path not found: ${requiredPath}`)
    }
  }

  if (options.enumsFile) {
    const enumsPath = path.resolve(rootDir, options.enumsFile)
    if (!fs.existsSync(enumsPath)) throw new Error(`Enum SQL file not found: ${enumsPath}`)
  }

  const entityArgs = ['--service', options.service]
  if (options.schema) entityArgs.push('--schema', options.schema)
  if (options.dryRun) entityArgs.push('--dry-run')

  const openApiArgs = ['--service', options.service]
  if (options.enumsFile) openApiArgs.push('--enums', path.resolve(rootDir, options.enumsFile))

  const componentArgs = ['--out', serviceDir]
  if (options.skipService) componentArgs.push('--skip-service')
  if (options.overwriteService) componentArgs.push('--overwrite-service')

  console.log(`Generating all artifacts for ${options.service}`)
  runStep('entities', tsxCliPath, entityGenerator, entityArgs, options.dryRun)
  runStep('openapi', tsxCliPath, openApiSqlGenerator, openApiArgs, options.dryRun)
  runStep('fastify', tsxCliPath, fastifyGenerator, componentArgs, options.dryRun)
  runStep('postman', tsxCliPath, postmanGenerator, [], options.dryRun)

  console.log(
    `\n${options.dryRun ? 'Generation plan validated' : 'All generators completed'} for ${options.service}`
  )
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
