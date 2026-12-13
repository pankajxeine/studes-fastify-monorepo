import { query } from '../db/pool.js';
import { randomSecret, sha256, encrypt } from '../security/crypto.js';

export class TenantService {
  async resolveDomain(hostname: string) {
    const host = hostname.trim().toLowerCase().replace(/\.$/, '').split(':')[0]!;
    const r = await query(`
      SELECT a.application_id,a.application_code,a.application_name,
             t.tenant_id,t.tenant_code,t.tenant_name,t.tenant_slug,t.status
      FROM auth_iam.tenant_domain d
      JOIN auth_iam.application a USING(application_id)
      JOIN auth_iam.tenant t USING(application_id,tenant_id)
      WHERE d.hostname=$1 AND d.is_verified=true
        AND a.status='active' AND t.status='active'
    `, [host]);
    if (!r.rows[0]) throw Object.assign(new Error('Tenant domain not found'),{statusCode:404});
    return r.rows[0];
  }

  async createApplication(input: {code:string;name:string;baseDomain?:string}) {
    const r = await query(
      `INSERT INTO auth_iam.application(application_code,application_name,base_domain)
       VALUES($1,$2,$3) RETURNING *`,
      [input.code.toLowerCase(),input.name,input.baseDomain ?? null]
    );
    return r.rows[0];
  }

  async createTenant(applicationId: string, input: {code:string;name:string;slug:string;hostname?:string}) {
    const client = await (await import('../db/pool.js')).pool.connect();
    try {
      await client.query('BEGIN');
      const t = await client.query(
        `INSERT INTO auth_iam.tenant(application_id,tenant_code,tenant_name,tenant_slug)
         VALUES($1,$2,$3,$4) RETURNING *`,
        [applicationId,input.code.toLowerCase(),input.name,input.slug.toLowerCase()]
      );
      if (input.hostname) {
        await client.query(
          `INSERT INTO auth_iam.tenant_domain(application_id,tenant_id,hostname,domain_type,is_verified,is_primary)
           VALUES($1,$2,$3,'platform',false,true)`,
          [applicationId,t.rows[0].tenant_id,input.hostname.toLowerCase()]
        );
      }
      await client.query('COMMIT');
      return t.rows[0];
    } catch (e) {
      await client.query('ROLLBACK'); throw e;
    } finally { client.release(); }
  }

  async createTenantClients(tenantId: string, applicationId: string, input: {
    name: string; redirectUris: string[]; postLogoutRedirectUris?: string[]
  }) {
    const publicId = `pub_${randomSecret(18)}`;
    const confidentialId = `srv_${randomSecret(18)}`;
    const secret = randomSecret(48);
    await query(`
      INSERT INTO auth_iam.oauth_clients
      (client_id,application_id,tenant_id,client_name,client_kind,client_secret_hash,client_secret_encrypted,
       redirect_uris,post_logout_redirect_uris,grant_types,response_types,scopes,
       token_endpoint_auth_method,pkce_required)
      VALUES
      ($1,$2,$3,$4 || ' Browser','public',NULL,NULL,$5,$6,
       ARRAY['authorization_code','refresh_token'],ARRAY['code'],
       ARRAY['openid','profile','email','offline_access'], 'none', true),
      ($7,$2,$3,$4 || ' Backend','confidential',$8,$9,$5,$6,
       ARRAY['client_credentials'],ARRAY[]::text[],
       ARRAY['openid','profile','email'], 'client_secret_basic', true)
    `, [publicId,applicationId,tenantId,input.name,input.redirectUris,
        input.postLogoutRedirectUris ?? [],confidentialId,sha256(secret),encrypt(secret)]);
    return {
      publicClient: { clientId: publicId, secret: null, pkceRequired: true },
      confidentialClient: { clientId: confidentialId, clientSecret: secret, secretShownOnce: true }
    };
  }
}
