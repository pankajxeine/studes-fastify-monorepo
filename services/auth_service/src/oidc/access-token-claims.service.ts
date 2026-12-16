import { query } from '../db/database.js';

export interface AccessTokenClaimContext {
  accountId?: string;
  clientId?: string;
}

/**
 * Adds a minimal identity and workspace snapshot to JWT access tokens.
 * Resource APIs must still check current membership and tenant-local policy
 * before accessing protected data.
 */
export class AccessTokenClaimsService {
  async build({ accountId, clientId }: AccessTokenClaimContext): Promise<Record<string, unknown>> {
    if (!clientId) throw new Error('OAuth client context is missing');

    const result = await query<{
      user_id: string | null;
      email: string | null;
      email_verified: boolean | null;
      display_name: string | null;
      application_id: string;
      application_code: string;
      application_name: string;
      registered_tenant_id: string | null;
      tenant_id: string | null;
      tenant_code: string | null;
      tenant_slug: string | null;
      tenant_name: string | null;
      membership_id: string | null;
    }>(
      `SELECT
         u.user_id,
         u.email_normalized AS email,
         (u.email_verified_at IS NOT NULL) AS email_verified,
         u.display_name,
         a.application_id,
         a.application_code,
         a.application_name,
         c.tenant_id AS registered_tenant_id,
         t.tenant_id,
         t.tenant_code,
         t.tenant_slug,
         t.tenant_name,
         m.membership_id
       FROM auth_iam.oauth_clients c
       JOIN auth_iam.application a
         ON a.application_id = c.application_id AND a.status = 'active'
       LEFT JOIN auth_iam.users u
         ON u.user_id = $2 AND u.status = 'active'
       LEFT JOIN auth_iam.tenant t
         ON t.tenant_id = c.tenant_id
        AND t.application_id = c.application_id
        AND t.status = 'active'
       LEFT JOIN iam.tenant_membership m
         ON m.auth_user_id = u.user_id
        AND m.application_id = c.application_id
        AND m.tenant_id = c.tenant_id
        AND m.status = 'active'
       WHERE c.client_id = $1 AND c.status = 'active'
       LIMIT 1`,
      [clientId, accountId ?? null],
    );

    const row = result.rows[0];
    if (!row) throw new Error('Application or OAuth client is inactive or unavailable');
    if (accountId && !row.user_id) throw new Error('User identity is inactive or unavailable');

    // A tenant-bound end-user token requires an active membership for this
    // exact application and tenant. Client-credentials tokens have no user.
    if (accountId && row.registered_tenant_id &&
        (!row.tenant_id || !row.membership_id)) {
      throw new Error('User does not have an active membership for this tenant');
    }

    return {
      ...(row.user_id ? {
        email: row.email ?? undefined,
        email_verified: Boolean(row.email_verified),
        name: row.display_name ?? undefined,
      } : {}),
      // app_id is retained as a backwards-compatible claim.
      app_id: row.application_id,
      application_id: row.application_id,
      application_code: row.application_code,
      application_name: row.application_name,
      ...(row.tenant_id ? {
        tenant_id: row.tenant_id,
        tenant_code: row.tenant_code,
        tenant_slug: row.tenant_slug,
        tenant_name: row.tenant_name,
        ...(row.membership_id ? { membership_id: row.membership_id } : {}),
      } : {}),
    };
  }
}
