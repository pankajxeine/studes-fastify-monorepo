import type { FastifyPluginAsync } from 'fastify'
import { ModuleCategoryService } from '../../services/catalog/module_category/ModuleCategoryService'

const ModuleCategoryRoutes: FastifyPluginAsync = async (app) => {
  const controller = new ModuleCategoryService()

  app.get('/module_category', { config: {"adminPermission":"catalog.module_category.read"} }, async (request, reply) => {
    const result = await controller.listModuleCategory(app, request)
    return reply.send(result)
  })
  app.post('/module_category', { config: {"adminPermission":"catalog.module_category.create"} }, async (request, reply) => {
    const result = await controller.createModuleCategory(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/module_category/:category_id', { config: {"adminPermission":"catalog.module_category.read"} }, async (request, reply) => {
    const result = await controller.getModuleCategoryById(app, request)
    return reply.send(result)
  })
  app.put('/module_category/:category_id', { config: {"adminPermission":"catalog.module_category.update"} }, async (request, reply) => {
    const result = await controller.updateModuleCategory(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/module_category/:category_id', { config: {"adminPermission":"catalog.module_category.delete"} }, async (request, reply) => {
    const result = await controller.deleteModuleCategory(app, request)
    return reply.send(result)
  })
}

export default ModuleCategoryRoutes
