import type { FastifyPluginAsync } from 'fastify'
import { ModuleVersionService } from '../../services/meta/module_version/ModuleVersionService'

const ModuleVersionRoutes: FastifyPluginAsync = async (app) => {
  const controller = new ModuleVersionService()

  app.get('/meta-module-version', { config: { "adminPermission": "meta.module_version.read" } }, async (request, reply) => {
    const result = await controller.listModuleVersion(app, request)
    return reply.send(result)
  })
  app.post('/meta-module-version', { config: { "adminPermission": "meta.module_version.create" } }, async (request, reply) => {
    const result = await controller.createModuleVersion(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/meta-module-version/:module_version_id', { config: { "adminPermission": "meta.module_version.read" } }, async (request, reply) => {
    const result = await controller.getModuleVersionById(app, request)
    return reply.send(result)
  })
  app.put('/meta-module-version/:module_version_id', { config: { "adminPermission": "meta.module_version.update" } }, async (request, reply) => {
    const result = await controller.updateModuleVersion(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/meta-module-version/:module_version_id', { config: { "adminPermission": "meta.module_version.delete" } }, async (request, reply) => {
    const result = await controller.deleteModuleVersion(app, request)
    return reply.send(result)
  })
}

export default ModuleVersionRoutes
