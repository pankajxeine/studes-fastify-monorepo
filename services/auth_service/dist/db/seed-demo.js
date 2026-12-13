import { readFile } from 'node:fs/promises';
import argon2 from 'argon2';
import { pool } from './pool.js';
const applicationId = '10000000-0000-4000-8000-000000000001';
const tenantId = '20000000-0000-4000-8000-000000000001';
const userId = '30000000-0000-4000-8000-000000000001';
const schemaName = 'demo_school';
const email = 'admin@demo-school.local';
const password = process.env.DEMO_ADMIN_PASSWORD ?? 'DemoPass123!Change';
try {
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const c = await pool.connect();
    try {
        await c.query('BEGIN');
        await c.query(`INSERT INTO auth_iam.application(application_id,application_code,application_name,base_domain,status)
      VALUES($1,'school-app','School Management','localhost','active')
      ON CONFLICT(application_id) DO UPDATE SET application_name=EXCLUDED.application_name,status='active'`, [applicationId]);
        await c.query(`INSERT INTO auth_iam.tenant(tenant_id,application_id,tenant_code,tenant_name,tenant_slug,status)
      VALUES($1,$2,'demo-school','Demo School','demo-school','active')
      ON CONFLICT(tenant_id) DO UPDATE SET tenant_name=EXCLUDED.tenant_name,status='active'`, [tenantId, applicationId]);
        await c.query(`INSERT INTO auth_iam.tenant_domain(application_id,tenant_id,hostname,domain_type,is_verified,is_primary)
      VALUES($1,$2,'localhost','platform',true,true)
      ON CONFLICT(hostname) DO UPDATE SET application_id=EXCLUDED.application_id,tenant_id=EXCLUDED.tenant_id,is_verified=true,is_primary=true`, [applicationId, tenantId]);
        const tenantTemplate = (await readFile('db/tenant-template/tenant_iam.sql', 'utf8')).replaceAll('__TENANT_SCHEMA__', schemaName);
        await c.query(tenantTemplate);
        await c.query(`INSERT INTO iam.tenant_authorization_policy(tenant_id,rbac_mode,tenant_schema_name)
      VALUES($1,'hybrid',$2) ON CONFLICT(tenant_id) DO UPDATE SET tenant_schema_name=EXCLUDED.tenant_schema_name,rbac_mode='hybrid'`, [tenantId, schemaName]);
        await c.query(`INSERT INTO auth_iam.users(user_id,email_normalized,email_verified_at,display_name,status)
      VALUES($1,$2,now(),'Demo School Admin','active')
      ON CONFLICT(user_id) DO UPDATE SET email_normalized=EXCLUDED.email_normalized,email_verified_at=now(),display_name=EXCLUDED.display_name,status='active'`, [userId, email]);
        await c.query(`INSERT INTO auth_iam.user_credentials(user_id,password_hash)
      VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET password_hash=EXCLUDED.password_hash,password_changed_at=now()`, [userId, passwordHash]);
        await c.query(`INSERT INTO iam.tenant_membership(auth_user_id,application_id,tenant_id,status,is_default)
      VALUES($1,$2,$3,'active',true) ON CONFLICT(application_id,tenant_id,auth_user_id) DO UPDATE SET status='active',is_default=true`, [userId, applicationId, tenantId]);
        const localUser = await c.query(`INSERT INTO ${schemaName}.iam_user(auth_user_id,display_name,status)
      VALUES($1,'Demo School Admin','active') ON CONFLICT(auth_user_id) DO UPDATE SET display_name=EXCLUDED.display_name,status='active' RETURNING tenant_user_id`, [userId]);
        const role = await c.query(`SELECT role_id FROM ${schemaName}.iam_role WHERE role_code='tenant_admin'`);
        await c.query(`INSERT INTO ${schemaName}.iam_user_role(tenant_user_id,role_id) VALUES($1,$2) ON CONFLICT DO NOTHING`, [localUser.rows[0].tenant_user_id, role.rows[0].role_id]);
        await c.query(`INSERT INTO auth_iam.oauth_clients
      (client_id,application_id,tenant_id,client_name,client_kind,redirect_uris,post_logout_redirect_uris,
       grant_types,response_types,scopes,token_endpoint_auth_method,pkce_required,status)
      VALUES('demo-school-web',$1,$2,'Demo School Web','public',ARRAY['http://localhost:9000/demo/callback'],
       ARRAY['http://localhost:9000/demo'],ARRAY['authorization_code','refresh_token'],ARRAY['code'],
       ARRAY['openid','profile','email','offline_access'],'none',true,'active')
      ON CONFLICT(client_id) DO UPDATE SET application_id=EXCLUDED.application_id,tenant_id=EXCLUDED.tenant_id,
       redirect_uris=EXCLUDED.redirect_uris,post_logout_redirect_uris=EXCLUDED.post_logout_redirect_uris,status='active'`, [applicationId, tenantId]);
        await c.query('COMMIT');
    }
    catch (error) {
        await c.query('ROLLBACK');
        throw error;
    }
    finally {
        c.release();
    }
    console.log('Demo tenant seeded.');
    console.log(`Login: ${email}`);
    console.log(`Password: ${password}`);
    console.log('Open: http://localhost:9000/demo');
}
finally {
    await pool.end();
}
