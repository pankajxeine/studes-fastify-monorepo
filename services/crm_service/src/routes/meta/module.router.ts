import type { FastifyPluginAsync } from 'fastify'
import { ModuleService } from '../../services/meta/module/ModuleService'

const ModuleRoutes: FastifyPluginAsync = async (app) => {
  const controller = new ModuleService()

  app.get('/meta-module', { config: { "adminPermission": "meta.module.read" } }, async (request, reply) => {
    const result = await controller.listModule(app, request)
    return reply.send(result)
  })
  app.post('/meta-module', { config: { "adminPermission": "meta.module.create" } }, async (request, reply) => {
    const result = await controller.createModule(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/meta-module/:module_id', { config: { "adminPermission": "meta.module.read" } }, async (request, reply) => {
    const result = await controller.getModuleById(app, request)
    return reply.send(result)
  })
  app.put('/meta-module/:module_id', { config: { "adminPermission": "meta.module.update" } }, async (request, reply) => {
    const result = await controller.updateModule(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/meta-module/:module_id', { config: { "adminPermission": "meta.module.delete" } }, async (request, reply) => {
    const result = await controller.deleteModule(app, request)
    return reply.send(result)
  })
}

export default ModuleRoutes
