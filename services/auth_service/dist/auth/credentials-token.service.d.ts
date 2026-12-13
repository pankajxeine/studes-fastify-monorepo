/**
 * First-party credential exchange used by trusted application backends.
 * Browser/mobile clients should prefer Authorization Code + PKCE; this route
 * exists to keep the current CRM login compatible during migration.
 */
export declare class CredentialsTokenService {
    private readonly passwords;
    private readonly tenants;
    issue(rawInput: unknown, ip: string): Promise<{
        accessToken: string;
        tokenType: string;
        expiresIn: number;
        tenantId: any;
        applicationId: any;
        user: {
            id: string;
            email: string;
            fullName: string | undefined;
        };
    }>;
}
