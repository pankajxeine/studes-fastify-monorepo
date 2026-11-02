import type { FastifyPluginAsync } from 'fastify'
import { TenantRegistrationsService } from '../../services/cpanel_router/tenant_registrations/TenantRegistrationsService'

const TenantRegistrationsRoutes: FastifyPluginAsync = async (app) => {
  const controller = new TenantRegistrationsService()

  app.get('/tenant_registrations', { config: {"adminPermission":"cpanel_router.tenant_registrations.read"} }, async (request, reply) => {
    const result = await controller.listTenantRegistrations(app, request)
    return reply.send(result)
  })
  app.post('/tenant_registrations', { config: {"adminPermission":"cpanel_router.tenant_registrations.create"} }, async (request, reply) => {
    const result = await controller.createTenantRegistrations(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/tenant_registrations/:registration_id', { config: {"adminPermission":"cpanel_router.tenant_registrations.read"} }, async (request, reply) => {
    const result = await controller.getTenantRegistrationsById(app, request)
    return reply.send(result)
  })
  app.put('/tenant_registrations/:registration_id', { config: {"adminPermission":"cpanel_router.tenant_registrations.update"} }, async (request, reply) => {
    const result = await controller.updateTenantRegistrations(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/tenant_registrations/:registration_id', { config: {"adminPermission":"cpanel_router.tenant_registrations.delete"} }, async (request, reply) => {
    const result = await controller.deleteTenantRegistrations(app, request)
    return reply.send(result)
  })
}

export default TenantRegistrationsRoutes
