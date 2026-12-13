export declare class PlatformAdminService {
    hasPermission(userId: string, permission: string): Promise<boolean>;
    grantRole(actorId: string, targetUserId: string, roleCode: string, ip: string): Promise<void>;
}
