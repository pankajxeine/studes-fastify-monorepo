import { JWTPayload } from 'jose';
export interface AuthPrincipal {
    userId: string;
    clientId: string;
    applicationId?: string;
    tenantId?: string;
    scopes: string[];
    claims: JWTPayload;
}
export declare function verifyAccessToken(authorization?: string): Promise<AuthPrincipal>;
