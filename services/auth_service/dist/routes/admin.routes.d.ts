import { FastifyInstance } from 'fastify';
import { AuthPrincipal } from '../security/access-token.js';
import { TenantContext } from '../tenant-admin/tenant-admin.service.js';
declare module 'fastify' {
    interface FastifyRequest {
        principal?: AuthPrincipal;
        tenantContext?: TenantContext;
    }
}
export declare function registerAdminRoutes(app: FastifyInstance): Promise<void>;
