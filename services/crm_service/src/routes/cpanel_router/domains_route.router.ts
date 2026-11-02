import type { FastifyPluginAsync } from 'fastify'
import { DomainsRouteService } from '../../services/cpanel_router/domains_route/DomainsRouteService'

const DomainsRouteRoutes: FastifyPluginAsync = async (app) => {
  const controller = new DomainsRouteService()

  app.get('/domains_route', { config: {"adminPermission":"cpanel_router.domains_route.read"} }, async (request, reply) => {
    const result = await controller.listDomainsRoute(app, request)
    return reply.send(result)
  })
  app.post('/domains_route', { config: {"adminPermission":"cpanel_router.domains_route.create"} }, async (request, reply) => {
    const result = await controller.createDomainsRoute(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/domains_route/:route_id', { config: {"adminPermission":"cpanel_router.domains_route.read"} }, async (request, reply) => {
    const result = await controller.getDomainsRouteById(app, request)
    return reply.send(result)
  })
  app.put('/domains_route/:route_id', { config: {"adminPermission":"cpanel_router.domains_route.update"} }, async (request, reply) => {
    const result = await controller.updateDomainsRoute(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/domains_route/:route_id', { config: {"adminPermission":"cpanel_router.domains_route.delete"} }, async (request, reply) => {
    const result = await controller.deleteDomainsRoute(app, request)
    return reply.send(result)
  })
}

export default DomainsRouteRoutes
