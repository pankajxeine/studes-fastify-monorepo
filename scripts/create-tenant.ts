import { Pool } from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes, scrypt as scryptCallback } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)

async function hashSecret(value: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scrypt(value, salt, 64)) as Buffer
  return `scrypt$${salt}$${derived.toString('hex')}`
}

function loadServiceSql(serviceName: string): string {
  const filePath = path.resolve(__dirname, `../services/${serviceName}/sql/tenant.sql`)
  return fs.readFileSync(filePath, 'utf8')
}

async function main() {
  const slug = process.argv[2]
  const name = process.argv[3] ?? slug
  if (!slug) {
    throw new Error('Usage: tsx scripts/create-tenant.ts <slug> [name]')
  }

  if (!/^[a-z0-9][a-z0-9-]{0,62}$/i.test(slug)) {
    throw new Error('slug must contain only letters, numbers, and hyphens')
  }

  const schemaName = `tenant_${slug.replace(/-/g, '_')}`
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const client = await pool.connect()

  try {
    await client.query('begin')
    const tenantRes = await client.query(
      `insert into public.tenants (name, slug, schema_name) values ($1, $2, $3) returning id, slug, schema_name`,
      [name, slug, schemaName]
    )

    await client.query(`create schema if not exists ${schemaName}`)
    await client.query(`set search_path to ${schemaName}, public`)

    const services = ['auth_service']
    for (const svc of services) {
      const sql = loadServiceSql(svc)
      await client.query(sql)
    }

    const clientId = `st_${randomBytes(18).toString('base64url')}`
    const clientSecret = randomBytes(36).toString('base64url')
    await client.query(
      `insert into ${schemaName}.iam_auth_client (client_id, client_secret_hash, name) values ($1, $2, $3)`,
      [clientId, await hashSecret(clientSecret), `${name} default client`]
    )

    await client.query('commit')
    console.log('tenant created', { ...tenantRes.rows[0], client_id: clientId, client_secret: clientSecret })
  } catch (err) {
    await client.query('rollback')
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
