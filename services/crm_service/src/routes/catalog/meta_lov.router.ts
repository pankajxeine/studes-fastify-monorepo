import type { FastifyPluginAsync } from 'fastify'
import { MetaLovService } from '../../services/catalog/meta_lov/MetaLovService'

const MetaLovRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MetaLovService()

  app.get('/meta_lov', { config: {"adminPermission":"catalog.meta_lov.read"} }, async (request, reply) => {
    const result = await controller.listMetaLov(app, request)
    return reply.send(result)
  })
  app.post('/meta_lov', { config: {"adminPermission":"catalog.meta_lov.create"} }, async (request, reply) => {
    const result = await controller.createMetaLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/meta_lov/:lov_id', { config: {"adminPermission":"catalog.meta_lov.read"} }, async (request, reply) => {
    const result = await controller.getMetaLovById(app, request)
    return reply.send(result)
  })
  app.put('/meta_lov/:lov_id', { config: {"adminPermission":"catalog.meta_lov.update"} }, async (request, reply) => {
    const result = await controller.updateMetaLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/meta_lov/:lov_id', { config: {"adminPermission":"catalog.meta_lov.delete"} }, async (request, reply) => {
    const result = await controller.deleteMetaLov(app, request)
    return reply.send(result)
  })
}

export default MetaLovRoutes
