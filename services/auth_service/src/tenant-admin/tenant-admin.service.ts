import { randomUUID } from 'node:crypto';
import { pool, query } from '../db/pool.js';
import { quoteIdentifier } from '../security/identifiers.js';

export interface TenantContext {
  userId: string;
  applicationId: string;
  tenantId: string;
  schemaName: string;
  membershipId: string;
}

export class TenantAdminService {
  async resolveContext(userId: string, tenantId: string, applicationId: string): Promise<TenantContext> {
    const r = await query<{
      membership_id:string; tenant_schema_name:string
    }>(`
      SELECT m.membership_id, p.tenant_schema_name::text
      FROM iam.tenant_membership m
      JOIN iam.tenant_authorization_policy p USING(tenant_id)
      JOIN auth_iam.tenant t ON t.tenant_id=m.tenant_id AND t.application_id=m.application_id
      WHERE m.auth_user_id=$1 AND m.tenant_id=$2 AND m.application_id=$3
        AND m.status='active' AND t.status='active'
    `, [userId,tenantId,applicationId]);
    const row = r.rows[0];
    if (!row) throw Object.assign(new Error('Active tenant membership required'),{statusCode:403});
    return { userId, tenantId, applicationId, membershipId: row.membership_id, schemaName: row.tenant_schema_name };
  }

  async assertTenantPermission(ctx: TenantContext, permissionCode: string): Promise<void> {
    const schema = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      SELECT 1
      FROM ${schema}.iam_user u
      JOIN ${schema}.iam_user_role ur USING(tenant_user_id)
      JOIN ${schema}.iam_role_permission rp USING(role_id)
      JOIN ${schema}.iam_permission p USING(permission_id)
      WHERE u.auth_user_id=$1 AND u.status='active' AND p.permission_code=$2
      LIMIT 1
    `, [ctx.userId,permissionCode]);
    if (!r.rowCount) throw Object.assign(new Error('Tenant permission denied'),{statusCode:403});
  }

  async listUsers(ctx: TenantContext) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      SELECT u.tenant_user_id,u.auth_user_id,u.display_name,u.status,
        COALESCE(json_agg(DISTINCT jsonb_build_object('role_code',r.role_code,'role_name',r.role_name))
          FILTER (WHERE r.role_id IS NOT NULL),'[]') AS roles
      FROM ${s}.iam_user u
      LEFT JOIN ${s}.iam_user_role ur USING(tenant_user_id)
      LEFT JOIN ${s}.iam_role r USING(role_id)
      GROUP BY u.tenant_user_id
      ORDER BY u.created_at DESC
    `);
    return r.rows;
  }

  async upsertTenantUser(ctx: TenantContext, input: {authUserId:string;displayName?:string;status?:string}) {
    const identity = await query(`SELECT 1 FROM auth_iam.users WHERE user_id=$1 AND status='active'`,[input.authUserId]);
    if (!identity.rowCount) throw Object.assign(new Error('Active global identity not found'),{statusCode:404});
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      INSERT INTO ${s}.iam_user(auth_user_id,display_name,status)
      VALUES($1,$2,$3)
      ON CONFLICT(auth_user_id) DO UPDATE
        SET display_name=EXCLUDED.display_name,status=EXCLUDED.status
      RETURNING tenant_user_id,auth_user_id,display_name,status
    `, [input.authUserId,input.displayName ?? null,input.status ?? 'invited']);
    await this.audit(ctx,'tenant.user.upsert','iam_user',r.rows[0].tenant_user_id);
    return r.rows[0];
  }


async createInvitation(ctx: TenantContext, email: string) {
  const { randomBytes, createHash } = await import('node:crypto');
  const s = quoteIdentifier(ctx.schemaName);
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const normalized = email.trim().toLowerCase();
  const r = await pool.query(`
    INSERT INTO ${s}.iam_user_invitation
      (email_normalized,invited_by_auth_user_id,token_hash,expires_at)
    VALUES($1,$2,$3,now() + interval '7 days')
    RETURNING invitation_id,email_normalized,expires_at
  `,[normalized,ctx.userId,tokenHash]);
  await this.audit(ctx,'tenant.user.invite','iam_user_invitation',r.rows[0].invitation_id);
  // Return token once to the trusted API/BFF so it can pass it to an email provider.
  return { ...r.rows[0], invitationToken: token };
}

  async createRole(ctx: TenantContext, input: {roleCode:string;roleName:string}) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      INSERT INTO ${s}.iam_role(role_code,role_name)
      VALUES($1,$2) RETURNING *
    `, [input.roleCode,input.roleName]);
    await this.audit(ctx,'tenant.role.create','iam_role',r.rows[0].role_id);
    return r.rows[0];
  }

  async listRoles(ctx: TenantContext) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      SELECT r.role_id,r.role_code,r.role_name,
        COALESCE(json_agg(DISTINCT p.permission_code)
          FILTER (WHERE p.permission_id IS NOT NULL),'[]') permissions
      FROM ${s}.iam_role r
      LEFT JOIN ${s}.iam_role_permission rp USING(role_id)
      LEFT JOIN ${s}.iam_permission p USING(permission_id)
      GROUP BY r.role_id ORDER BY r.role_name
    `);
    return r.rows;
  }

  async createPermission(ctx: TenantContext, input: {permissionCode:string;description?:string}) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      INSERT INTO ${s}.iam_permission(permission_code,description)
      VALUES($1,$2) RETURNING *
    `, [input.permissionCode,input.description ?? null]);
    await this.audit(ctx,'tenant.permission.create','iam_permission',r.rows[0].permission_id);
    return r.rows[0];
  }

  async assignRole(ctx: TenantContext, authUserId: string, roleId: string) {
    const s = quoteIdentifier(ctx.schemaName);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const u = await client.query(`SELECT tenant_user_id FROM ${s}.iam_user WHERE auth_user_id=$1 AND status='active' FOR UPDATE`,[authUserId]);
      if (!u.rows[0]) throw new Error('Active tenant user not found');
      await client.query(`INSERT INTO ${s}.iam_user_role(tenant_user_id,role_id) VALUES($1,$2) ON CONFLICT DO NOTHING`,[u.rows[0].tenant_user_id,roleId]);
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
    await this.audit(ctx,'tenant.role.assign','iam_user',authUserId);
  }


async assignPermissionToRole(ctx: TenantContext, roleId: string, permissionId: string) {
  const s = quoteIdentifier(ctx.schemaName);
  await pool.query(`
    INSERT INTO ${s}.iam_role_permission(role_id,permission_id)
    VALUES($1,$2) ON CONFLICT DO NOTHING
  `,[roleId,permissionId]);
  await this.audit(ctx,'tenant.permission.assign','iam_role',roleId);
}

async provisionFirstOwner(applicationId: string, tenantId: string, authUserId: string) {
  const identity = await query(`SELECT 1 FROM auth_iam.users WHERE user_id=$1 AND status='active'`,[authUserId]);
  if (!identity.rowCount) throw Object.assign(new Error('Active global identity not found'),{statusCode:404});
  const registry = await query<{tenant_schema_name:string}>(
    `SELECT tenant_schema_name::text FROM iam.tenant_authorization_policy WHERE tenant_id=$1`,
    [tenantId]
  );
  if (!registry.rows[0]) throw new Error('Tenant authorization schema is not provisioned');
  const s = quoteIdentifier(registry.rows[0].tenant_schema_name);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const member = await client.query(`
      INSERT INTO iam.tenant_membership(auth_user_id,application_id,tenant_id,status,is_default)
      VALUES($1,$2,$3,'active',true)
      ON CONFLICT(application_id,tenant_id,auth_user_id)
      DO UPDATE SET status='active'
      RETURNING membership_id
    `,[authUserId,applicationId,tenantId]);
    const local = await client.query(`
      INSERT INTO ${s}.iam_user(auth_user_id,display_name,status)
      VALUES($1,NULL,'active')
      ON CONFLICT(auth_user_id) DO UPDATE SET status='active'
      RETURNING tenant_user_id
    `,[authUserId]);
    const role = await client.query(`SELECT role_id FROM ${s}.iam_role WHERE role_code='tenant_admin'`);
    if (!role.rows[0]) throw new Error('Tenant schema has no tenant_admin role; apply tenant template first');
    await client.query(`
      INSERT INTO ${s}.iam_user_role(tenant_user_id,role_id)
      VALUES($1,$2) ON CONFLICT DO NOTHING
    `,[local.rows[0].tenant_user_id,role.rows[0].role_id]);
    await client.query('COMMIT');
    return {membershipId:member.rows[0].membership_id,tenantUserId:local.rows[0].tenant_user_id};
  } catch(e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}

  async setPolicy(ctx: TenantContext, input: {policyCode:string;effect:'allow'|'deny';resourcePattern:string;conditions?:object}) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(`
      INSERT INTO ${s}.iam_policy(policy_code,effect,resource_pattern,conditions)
      VALUES($1,$2,$3,$4)
      ON CONFLICT(policy_code) DO UPDATE SET
        effect=EXCLUDED.effect,resource_pattern=EXCLUDED.resource_pattern,
        conditions=EXCLUDED.conditions,enabled=true
      RETURNING *
    `,[input.policyCode,input.effect,input.resourcePattern,JSON.stringify(input.conditions ?? {})]);
    await this.audit(ctx,'tenant.policy.upsert','iam_policy',r.rows[0].policy_id);
    return r.rows[0];
  }

  async listPolicies(ctx: TenantContext) {
    const s = quoteIdentifier(ctx.schemaName);
    return (await pool.query(`SELECT * FROM ${s}.iam_policy ORDER BY policy_code`)).rows;
  }

  async disableUser(ctx: TenantContext, authUserId: string) {
    const s = quoteIdentifier(ctx.schemaName);
    const r = await pool.query(
      `UPDATE ${s}.iam_user SET status='disabled' WHERE auth_user_id=$1 RETURNING tenant_user_id`,
      [authUserId]
    );
    if (!r.rowCount) throw new Error('Tenant user not found');
    await this.audit(ctx,'tenant.user.disable','iam_user',authUserId);
  }

  private async audit(ctx: TenantContext, action: string, targetType: string, targetId: string) {
    const s = quoteIdentifier(ctx.schemaName);
    await pool.query(`
      INSERT INTO ${s}.iam_audit_log(actor_auth_user_id,action,target_type,target_id,details)
      VALUES($1,$2,$3,$4,$5)
    `,[ctx.userId,action,targetType,targetId,JSON.stringify({membershipId:ctx.membershipId})]);
  }
}
