import { query } from '../db/pool.js';
import { decrypt } from '../security/crypto.js';
/** PostgreSQL adapter for oidc-provider v9. Client is resolved dynamically
 * from auth_iam.oauth_clients; all other models use the persisted artifact table.
 */
export class PgAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async upsert(id, payload, expiresIn) {
        const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000) : null;
        await query(`
      INSERT INTO auth_iam.oidc_artifacts(artifact_id,model_name,payload,expires_at,grant_id,user_code,uid)
      VALUES($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT(artifact_id) DO UPDATE SET
        payload=EXCLUDED.payload,expires_at=EXCLUDED.expires_at,
        grant_id=EXCLUDED.grant_id,user_code=EXCLUDED.user_code,uid=EXCLUDED.uid
    `, [id, this.name, JSON.stringify(payload), expiresAt,
            payload.grantId ?? null, payload.userCode ?? null, payload.uid ?? null]);
    }
    async find(id) {
        if (this.name === 'Client') {
            const r = await query(`SELECT client_id,client_name,client_kind,client_secret_encrypted,redirect_uris,
          post_logout_redirect_uris,grant_types,response_types,scopes,token_endpoint_auth_method,status
        FROM auth_iam.oauth_clients WHERE client_id=$1`, [id]);
            const c = r.rows[0];
            if (!c || c.status !== 'active')
                return undefined;
            return {
                client_id: c.client_id,
                client_name: c.client_name,
                ...(c.client_secret_encrypted ? { client_secret: decrypt(c.client_secret_encrypted) } : {}),
                redirect_uris: c.redirect_uris,
                post_logout_redirect_uris: c.post_logout_redirect_uris,
                grant_types: c.grant_types,
                response_types: c.response_types,
                scope: c.scopes.join(' '),
                token_endpoint_auth_method: c.token_endpoint_auth_method,
                application_type: 'web'
            };
        }
        const r = await query(`SELECT payload,expires_at,consumed_at FROM auth_iam.oidc_artifacts
       WHERE artifact_id=$1 AND model_name=$2`, [id, this.name]);
        const row = r.rows[0];
        if (!row || (row.expires_at && row.expires_at.getTime() <= Date.now()))
            return undefined;
        return { ...row.payload, ...(row.consumed_at ? { consumed: Math.floor(row.consumed_at.getTime() / 1000) } : {}) };
    }
    async findByUserCode(userCode) {
        const r = await query(`SELECT payload FROM auth_iam.oidc_artifacts WHERE user_code=$1 AND model_name=$2 AND (expires_at IS NULL OR expires_at>now())`, [userCode, this.name]);
        return r.rows[0]?.payload;
    }
    async findByUid(uid) {
        const r = await query(`SELECT payload FROM auth_iam.oidc_artifacts WHERE uid=$1 AND model_name=$2 AND (expires_at IS NULL OR expires_at>now())`, [uid, this.name]);
        return r.rows[0]?.payload;
    }
    async consume(id) {
        await query(`UPDATE auth_iam.oidc_artifacts SET consumed_at=now() WHERE artifact_id=$1 AND model_name=$2`, [id, this.name]);
    }
    async destroy(id) {
        await query(`DELETE FROM auth_iam.oidc_artifacts WHERE artifact_id=$1 AND model_name=$2`, [id, this.name]);
    }
    async revokeByGrantId(grantId) {
        await query(`DELETE FROM auth_iam.oidc_artifacts WHERE grant_id=$1 AND model_name=$2`, [grantId, this.name]);
    }
    async clear() {
        await query(`DELETE FROM auth_iam.oidc_artifacts WHERE model_name=$1`, [this.name]);
    }
}
