import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().default(9000),
  DATABASE_URL: z.string().min(1),
  AUTH_ISSUER: z.string().url(),
  AUTH_COOKIE_SECRET: z.string().min(32),
  AUTH_ENCRYPTION_KEY_BASE64: z.string().min(40),
  // Comma-separated browser origins. Keep this explicit; never use '*' when
  // credentials or authorization headers are involved.
  AUTH_CORS_ORIGIN: z.string().default('http://localhost:*,http://127.0.0.1:*'),
  OIDC_INTERACTION_URL: z.string().default('/interactions'),
  OIDC_DEV_CLIENT_ID: z.string().optional(),
  OIDC_DEV_CLIENT_SECRET: z.string().optional(),
  RESOURCE_API_IDENTIFIER: z.string().default('http://localhost:3030,http://127.0.0.1:3030'),
  RESOURCE_API_CLIENT_IDS: z.string().default('demo-saas-web'),
});
export const config = schema.parse(process.env);
