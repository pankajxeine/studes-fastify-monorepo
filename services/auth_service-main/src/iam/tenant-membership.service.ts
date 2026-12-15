import { query } from '../db/database.js';

export class TenantMembershipService {
  async assertActiveMembership(userId: string, applicationId: string, tenantId: string) {
    // In this deployment model membership rows live in the central application IAM schema.
    const r = await query(
      `SELECT 1 FROM iam.tenant_membership
       WHERE auth_user_id=$1 AND application_id=$2 AND tenant_id=$3 AND status='active'`,
      [userId,applicationId,tenantId]
    );
    if (!r.rowCount) throw new Error('User is not an active member of this tenant');
  }
}
