export declare class TenantService {
    resolveDomain(hostname: string): Promise<any>;
    createApplication(input: {
        code: string;
        name: string;
        baseDomain?: string;
    }): Promise<any>;
    createTenant(applicationId: string, input: {
        code: string;
        name: string;
        slug: string;
        hostname?: string;
    }): Promise<any>;
    createTenantClients(tenantId: string, applicationId: string, input: {
        name: string;
        redirectUris: string[];
        postLogoutRedirectUris?: string[];
    }): Promise<{
        publicClient: {
            clientId: string;
            secret: null;
            pkceRequired: boolean;
        };
        confidentialClient: {
            clientId: string;
            clientSecret: string;
            secretShownOnce: boolean;
        };
    }>;
}
