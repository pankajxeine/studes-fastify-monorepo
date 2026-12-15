import { query } from '../db/database.js';

export class PlatformAdminService {
  async hasPermission(userId: string, permission: string): Promise<boolean> {
    const r = await query(`
      SELECT 1
      FROM auth_iam.platform_user_role ur
      JOIN auth_iam.platform_role_permission rp USING(platform_role_id)
      JOIN auth_iam.platform_permission p USING(platform_permission_id)
      WHERE ur.user_id=$1 AND p.permission_code=$2
      LIMIT 1
    `, [userId, permission]);
    return r.rowCount > 0;
  }

  async grantRole(actorId: string, targetUserId: string, roleCode: string, ip: string) {
    const r = await query<{platform_role_id:string}>(
      `SELECT platform_role_id FROM auth_iam.platform_role WHERE role_code=$1`, [roleCode]
    );
    if (!r.rows[0]) throw new Error('Unknown platform role');
    await query(`
      INSERT INTO auth_iam.platform_user_role(user_id,platform_role_id,assigned_by)
      VALUES($1,$2,$3) ON CONFLICT DO NOTHING
    `, [targetUserId,r.rows[0].platform_role_id,actorId]);
    await query(`
      INSERT INTO auth_iam.platform_audit_log(actor_user_id,action,target_type,target_id,source_ip,details)
      VALUES($1,'platform.role.grant','user',$2,$3,jsonb_build_object('roleCode',$4))
    `, [actorId,targetUserId,ip,roleCode]);
  }
}
