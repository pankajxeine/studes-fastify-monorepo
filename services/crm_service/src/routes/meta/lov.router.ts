import type { FastifyPluginAsync } from 'fastify'
import { LovService } from '../../services/meta/lov/LovService'

const LovRoutes: FastifyPluginAsync = async (app) => {
  const controller = new LovService()

  app.get('/lov', { config: {"adminPermission":"meta.lov.read"} }, async (request, reply) => {
    const result = await controller.listLov(app, request)
    return reply.send(result)
  })
  app.post('/lov', { config: {"adminPermission":"meta.lov.create"} }, async (request, reply) => {
    const result = await controller.createLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/lov/:lov_id', { config: {"adminPermission":"meta.lov.read"} }, async (request, reply) => {
    const result = await controller.getLovById(app, request)
    return reply.send(result)
  })
  app.put('/lov/:lov_id', { config: {"adminPermission":"meta.lov.update"} }, async (request, reply) => {
    const result = await controller.updateLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/lov/:lov_id', { config: {"adminPermission":"meta.lov.delete"} }, async (request, reply) => {
    const result = await controller.deleteLov(app, request)
    return reply.send(result)
  })
}

export default LovRoutes
