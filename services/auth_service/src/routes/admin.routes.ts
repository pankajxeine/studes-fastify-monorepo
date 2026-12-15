import { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { verifyAccessToken, AuthPrincipal } from '../security/access-token.js';
import { PlatformAdminService } from '../platform/platform-admin.service.js';
import { TenantAdminService, TenantContext } from '../tenant-admin/tenant-admin.service.js';

declare module 'fastify' {
  interface FastifyRequest {
    principal?: AuthPrincipal;
    tenantContext?: TenantContext;
  }
}

const platform = new PlatformAdminService();
const tenantAdmin = new TenantAdminService();

async function authenticate(req: FastifyRequest) {
  req.principal = await verifyAccessToken(req.headers.authorization);
}
function requirePlatform(permission: string) {
  return async (req: FastifyRequest) => {
    if (!req.principal) await authenticate(req);
    if (!await platform.hasPermission(req.principal!.userId, permission)) {
      throw Object.assign(new Error('Platform permission denied'), { statusCode: 403 });
    }
  };
}
function requireTenant(permission: string) {
  return async (req: FastifyRequest) => {
    if (!req.principal) await authenticate(req);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const params = req.params as Record<string, unknown>;
    const tenantId = String(params.tenantId ?? body.tenantId ?? req.headers['x-tenant-id'] ?? '');
    const applicationId = String(body.applicationId ?? req.headers['x-application-id'] ?? req.principal!.applicationId ?? '');
    if (!tenantId || !applicationId) throw Object.assign(new Error('Tenant and application context required'),{statusCode:400});
    if (req.principal!.tenantId && req.principal!.tenantId !== tenantId) {
      throw Object.assign(new Error('Access token is bound to a different tenant'),{statusCode:403});
    }
    if (req.principal!.applicationId && req.principal!.applicationId !== applicationId) {
      throw Object.assign(new Error('Access token is bound to a different application'),{statusCode:403});
    }
    const ctx = await tenantAdmin.resolveContext(req.principal!.userId,tenantId,applicationId);
    await tenantAdmin.assertTenantPermission(ctx,permission);
    req.tenantContext = ctx;
  };
}

export async function registerAdminRoutes(app: FastifyInstance) {
  // Platform administration: role/permission protected, separate from tenant IAM.
  app.get('/v1/platform/tenants', { preHandler: requirePlatform('platform.tenants.read') }, async () => {
    const { query } = await import('../db/database.js');
    return (await query(`
      SELECT a.application_code,t.tenant_id,t.tenant_code,t.tenant_name,t.tenant_slug,t.status
      FROM auth_iam.tenant t JOIN auth_iam.application a USING(application_id)
      ORDER BY a.application_code,t.tenant_name
    `)).rows;
  });

  app.post('/v1/platform/users/:userId/roles', { preHandler: requirePlatform('platform.platform_admins.manage') }, async (req) => {
    const p = req.params as {userId:string};
    const b = z.object({roleCode:z.string().min(1)}).parse(req.body);
    const ip = req.ip;
    await platform.grantRole(req.principal!.userId,p.userId,b.roleCode,ip);
    return {status:'assigned'};
  });


app.post('/v1/platform/tenants/:tenantId/owners', {
  preHandler: requirePlatform('platform.tenants.manage')
}, async (req, reply) => {
  const p = req.params as {tenantId:string};
  const b = z.object({applicationId:z.string().uuid(),authUserId:z.string().uuid()}).parse(req.body);
  const result = await tenantAdmin.provisionFirstOwner(b.applicationId,p.tenantId,b.authUserId);
  return reply.code(201).send(result);
});

  app.get('/v1/platform/audit', { preHandler: requirePlatform('platform.audit.read') }, async () => {
    const { query } = await import('../db/database.js');
    return (await query(`SELECT * FROM auth_iam.platform_audit_log ORDER BY created_at DESC LIMIT 200`)).rows;
  });

  // Tenant administration: every route resolves membership from authenticated sub.
  app.get('/v1/tenant-admin/users', { preHandler: requireTenant('iam.users.read') }, async (req) =>
    tenantAdmin.listUsers(req.tenantContext!));


app.post('/v1/tenant-admin/invitations', { preHandler: requireTenant('iam.users.invite') }, async (req, reply) => {
  const b = z.object({email:z.string().email().max(320)}).parse(req.body);
  const invitation = await tenantAdmin.createInvitation(req.tenantContext!,b.email);
  // Integrate an email connector here. Never log invitationToken.
  return reply.code(201).send(invitation);
});

  app.post('/v1/tenant-admin/users', { preHandler: requireTenant('iam.users.invite') }, async (req, reply) => {
    const b = z.object({authUserId:z.string().uuid(),displayName:z.string().max(160).optional()}).parse(req.body);
    const user = await tenantAdmin.upsertTenantUser(req.tenantContext!,b);
    return reply.code(201).send(user);
  });

  app.patch('/v1/tenant-admin/users/:authUserId/disable', { preHandler: requireTenant('iam.users.update') }, async (req) => {
    const p = req.params as {authUserId:string};
    await tenantAdmin.disableUser(req.tenantContext!,p.authUserId);
    return {status:'disabled'};
  });

  app.get('/v1/tenant-admin/roles', { preHandler: requireTenant('iam.roles.read') }, async (req) =>
    tenantAdmin.listRoles(req.tenantContext!));

  app.post('/v1/tenant-admin/roles', { preHandler: requireTenant('iam.roles.create') }, async (req, reply) => {
    const b = z.object({roleCode:z.string().regex(/^[a-z][a-z0-9_.-]{1,79}$/),roleName:z.string().min(1).max(160)}).parse(req.body);
    return reply.code(201).send(await tenantAdmin.createRole(req.tenantContext!,b));
  });


app.post('/v1/tenant-admin/roles/:roleId/permissions/:permissionId', {
  preHandler: requireTenant('iam.permissions.manage')
}, async (req) => {
  const p = req.params as {roleId:string;permissionId:string};
  await tenantAdmin.assignPermissionToRole(req.tenantContext!,p.roleId,p.permissionId);
  return {status:'assigned'};
});

  app.post('/v1/tenant-admin/permissions', { preHandler: requireTenant('iam.permissions.manage') }, async (req, reply) => {
    const b = z.object({permissionCode:z.string().min(3).max(160),description:z.string().optional()}).parse(req.body);
    return reply.code(201).send(await tenantAdmin.createPermission(req.tenantContext!,b));
  });

  app.post('/v1/tenant-admin/roles/:roleId/users/:authUserId', { preHandler: requireTenant('iam.roles.assign') }, async (req) => {
    const p = req.params as {roleId:string;authUserId:string};
    await tenantAdmin.assignRole(req.tenantContext!,p.authUserId,p.roleId);
    return {status:'assigned'};
  });

  app.get('/v1/tenant-admin/policies', { preHandler: requireTenant('iam.policies.read') }, async (req) =>
    tenantAdmin.listPolicies(req.tenantContext!));

  app.put('/v1/tenant-admin/policies', { preHandler: requireTenant('iam.policies.manage') }, async (req) => {
    const b = z.object({
      policyCode:z.string().min(1).max(100),
      effect:z.enum(['allow','deny']),
      resourcePattern:z.string().min(1),
      conditions:z.record(z.unknown()).optional()
    }).parse(req.body);
    return tenantAdmin.setPolicy(req.tenantContext!,b);
  });
}
