export interface TenantContext {
    userId: string;
    applicationId: string;
    tenantId: string;
    schemaName: string;
    membershipId: string;
}
export declare class TenantAdminService {
    resolveContext(userId: string, tenantId: string, applicationId: string): Promise<TenantContext>;
    assertTenantPermission(ctx: TenantContext, permissionCode: string): Promise<void>;
    listUsers(ctx: TenantContext): Promise<any[]>;
    upsertTenantUser(ctx: TenantContext, input: {
        authUserId: string;
        displayName?: string;
        status?: string;
    }): Promise<any>;
    createInvitation(ctx: TenantContext, email: string): Promise<any>;
    createRole(ctx: TenantContext, input: {
        roleCode: string;
        roleName: string;
    }): Promise<any>;
    listRoles(ctx: TenantContext): Promise<any[]>;
    createPermission(ctx: TenantContext, input: {
        permissionCode: string;
        description?: string;
    }): Promise<any>;
    assignRole(ctx: TenantContext, authUserId: string, roleId: string): Promise<void>;
    assignPermissionToRole(ctx: TenantContext, roleId: string, permissionId: string): Promise<void>;
    provisionFirstOwner(applicationId: string, tenantId: string, authUserId: string): Promise<{
        membershipId: any;
        tenantUserId: any;
    }>;
    setPolicy(ctx: TenantContext, input: {
        policyCode: string;
        effect: 'allow' | 'deny';
        resourcePattern: string;
        conditions?: object;
    }): Promise<any>;
    listPolicies(ctx: TenantContext): Promise<any[]>;
    disableUser(ctx: TenantContext, authUserId: string): Promise<void>;
    private audit;
}
