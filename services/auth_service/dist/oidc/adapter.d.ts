/** PostgreSQL adapter for oidc-provider v9. Client is resolved dynamically
 * from auth_iam.oauth_clients; all other models use the persisted artifact table.
 */
export declare class PgAdapter {
    private readonly name;
    constructor(name: string);
    upsert(id: string, payload: Record<string, unknown>, expiresIn?: number): Promise<void>;
    find(id: string): Promise<Record<string, unknown> | undefined>;
    findByUserCode(userCode: string): Promise<Record<string, unknown> | undefined>;
    findByUid(uid: string): Promise<Record<string, unknown> | undefined>;
    consume(id: string): Promise<void>;
    destroy(id: string): Promise<void>;
    revokeByGrantId(grantId: string): Promise<void>;
    clear(): Promise<void>;
}
