import type { FastifyPluginAsync } from 'fastify'
import { ModuleNavigationService } from '../../services/catalog/module_navigation/ModuleNavigationService'

const ModuleNavigationRoutes: FastifyPluginAsync = async (app) => {
  const controller = new ModuleNavigationService()

  app.get('/module_navigation', { config: {"adminPermission":"catalog.module_navigation.read"} }, async (request, reply) => {
    const result = await controller.listModuleNavigation(app, request)
    return reply.send(result)
  })
  app.post('/module_navigation', { config: {"adminPermission":"catalog.module_navigation.create"} }, async (request, reply) => {
    const result = await controller.createModuleNavigation(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/module_navigation/:navigation_id', { config: {"adminPermission":"catalog.module_navigation.read"} }, async (request, reply) => {
    const result = await controller.getModuleNavigationById(app, request)
    return reply.send(result)
  })
  app.put('/module_navigation/:navigation_id', { config: {"adminPermission":"catalog.module_navigation.update"} }, async (request, reply) => {
    const result = await controller.updateModuleNavigation(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/module_navigation/:navigation_id', { config: {"adminPermission":"catalog.module_navigation.delete"} }, async (request, reply) => {
    const result = await controller.deleteModuleNavigation(app, request)
    return reply.send(result)
  })
}

export default ModuleNavigationRoutes
