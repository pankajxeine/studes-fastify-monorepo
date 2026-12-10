import type { FastifyPluginAsync } from 'fastify'
import { MetaModuleVersionService } from '../../services/catalog/meta_module_version/MetaModuleVersionService'

const MetaModuleVersionRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MetaModuleVersionService()

  app.get('/meta_module_version', { config: {"adminPermission":"catalog.meta_module_version.read"} }, async (request, reply) => {
    const result = await controller.listMetaModuleVersion(app, request)
    return reply.send(result)
  })
  app.post('/meta_module_version', { config: {"adminPermission":"catalog.meta_module_version.create"} }, async (request, reply) => {
    const result = await controller.createMetaModuleVersion(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/meta_module_version/:module_version_id', { config: {"adminPermission":"catalog.meta_module_version.read"} }, async (request, reply) => {
    const result = await controller.getMetaModuleVersionById(app, request)
    return reply.send(result)
  })
  app.put('/meta_module_version/:module_version_id', { config: {"adminPermission":"catalog.meta_module_version.update"} }, async (request, reply) => {
    const result = await controller.updateMetaModuleVersion(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/meta_module_version/:module_version_id', { config: {"adminPermission":"catalog.meta_module_version.delete"} }, async (request, reply) => {
    const result = await controller.deleteMetaModuleVersion(app, request)
    return reply.send(result)
  })
}

export default MetaModuleVersionRoutes
