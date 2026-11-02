import type { FastifyPluginAsync } from 'fastify'
import { SkeletonDbDetailsService } from '../../services/cpanel_router/skeleton_db_details/SkeletonDbDetailsService'

const SkeletonDbDetailsRoutes: FastifyPluginAsync = async (app) => {
  const controller = new SkeletonDbDetailsService()

  app.get('/skeleton_db_details', { config: {"adminPermission":"cpanel_router.skeleton_db_details.read"} }, async (request, reply) => {
    const result = await controller.listSkeletonDbDetails(app, request)
    return reply.send(result)
  })
  app.post('/skeleton_db_details', { config: {"adminPermission":"cpanel_router.skeleton_db_details.create"} }, async (request, reply) => {
    const result = await controller.createSkeletonDbDetails(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/skeleton_db_details/:skeleton_db_id', { config: {"adminPermission":"cpanel_router.skeleton_db_details.read"} }, async (request, reply) => {
    const result = await controller.getSkeletonDbDetailsById(app, request)
    return reply.send(result)
  })
  app.put('/skeleton_db_details/:skeleton_db_id', { config: {"adminPermission":"cpanel_router.skeleton_db_details.update"} }, async (request, reply) => {
    const result = await controller.updateSkeletonDbDetails(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/skeleton_db_details/:skeleton_db_id', { config: {"adminPermission":"cpanel_router.skeleton_db_details.delete"} }, async (request, reply) => {
    const result = await controller.deleteSkeletonDbDetails(app, request)
    return reply.send(result)
  })
}

export default SkeletonDbDetailsRoutes
