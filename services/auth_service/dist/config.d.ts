import 'dotenv/config';
export declare const config: {
    NODE_ENV: "development" | "test" | "production";
    HOST: string;
    PORT: number;
    DATABASE_URL: string;
    AUTH_ISSUER: string;
    AUTH_COOKIE_SECRET: string;
    AUTH_ENCRYPTION_KEY_BASE64: string;
    OIDC_INTERACTION_URL: string;
    OIDC_DEV_CLIENT_ID?: string | undefined;
    OIDC_DEV_CLIENT_SECRET?: string | undefined;
};
