export declare class MfaService {
    beginTotp(userId: string, email: string): Promise<{
        secret: string;
        otpauth: string;
        qrDataUrl: string;
    }>;
    verifyTotp(userId: string, token: string): Promise<void>;
    isRequired(userId: string): Promise<boolean>;
    verifyLogin(userId: string, token: string): Promise<void>;
}
