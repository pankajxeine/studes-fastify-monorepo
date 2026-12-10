import type { FastifyPluginAsync } from 'fastify'
import { MetaModuleService } from '../../services/catalog/meta_module/MetaModuleService'

const MetaModuleRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MetaModuleService()

  app.get('/meta_module', { config: {"adminPermission":"catalog.meta_module.read"} }, async (request, reply) => {
    const result = await controller.listMetaModule(app, request)
    return reply.send(result)
  })
  app.post('/meta_module', { config: {"adminPermission":"catalog.meta_module.create"} }, async (request, reply) => {
    const result = await controller.createMetaModule(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/meta_module/:module_id', { config: {"adminPermission":"catalog.meta_module.read"} }, async (request, reply) => {
    const result = await controller.getMetaModuleById(app, request)
    return reply.send(result)
  })
  app.put('/meta_module/:module_id', { config: {"adminPermission":"catalog.meta_module.update"} }, async (request, reply) => {
    const result = await controller.updateMetaModule(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/meta_module/:module_id', { config: {"adminPermission":"catalog.meta_module.delete"} }, async (request, reply) => {
    const result = await controller.deleteMetaModule(app, request)
    return reply.send(result)
  })
}

export default MetaModuleRoutes
