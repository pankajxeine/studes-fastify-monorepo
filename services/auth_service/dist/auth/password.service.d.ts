export declare class PasswordService {
    verify(email: string, password: string, ip: string): Promise<{
        userId: string;
    }>;
    setPassword(userId: string, password: string): Promise<void>;
}
