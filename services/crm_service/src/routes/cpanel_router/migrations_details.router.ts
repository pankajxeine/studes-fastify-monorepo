import type { FastifyPluginAsync } from 'fastify'
import { MigrationsDetailsService } from '../../services/cpanel_router/migrations_details/MigrationsDetailsService'

const MigrationsDetailsRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MigrationsDetailsService()

  app.get('/migrations_details', { config: {"adminPermission":"cpanel_router.migrations_details.read"} }, async (request, reply) => {
    const result = await controller.listMigrationsDetails(app, request)
    return reply.send(result)
  })
  app.post('/migrations_details', { config: {"adminPermission":"cpanel_router.migrations_details.create"} }, async (request, reply) => {
    const result = await controller.createMigrationsDetails(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/migrations_details/:migration_id', { config: {"adminPermission":"cpanel_router.migrations_details.read"} }, async (request, reply) => {
    const result = await controller.getMigrationsDetailsById(app, request)
    return reply.send(result)
  })
  app.put('/migrations_details/:migration_id', { config: {"adminPermission":"cpanel_router.migrations_details.update"} }, async (request, reply) => {
    const result = await controller.updateMigrationsDetails(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/migrations_details/:migration_id', { config: {"adminPermission":"cpanel_router.migrations_details.delete"} }, async (request, reply) => {
    const result = await controller.deleteMigrationsDetails(app, request)
    return reply.send(result)
  })
}

export default MigrationsDetailsRoutes
