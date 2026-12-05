import type { FastifyPluginAsync } from 'fastify'
import { NavigationSurfaceService } from '../../services/catalog/navigation_surface/NavigationSurfaceService'

const NavigationSurfaceRoutes: FastifyPluginAsync = async (app) => {
  const controller = new NavigationSurfaceService()

  app.get('/navigation_surface', { config: {"adminPermission":"catalog.navigation_surface.read"} }, async (request, reply) => {
    const result = await controller.listNavigationSurface(app, request)
    return reply.send(result)
  })
  app.post('/navigation_surface', { config: {"adminPermission":"catalog.navigation_surface.create"} }, async (request, reply) => {
    const result = await controller.createNavigationSurface(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/navigation_surface/:navigation_surface_id', { config: {"adminPermission":"catalog.navigation_surface.read"} }, async (request, reply) => {
    const result = await controller.getNavigationSurfaceById(app, request)
    return reply.send(result)
  })
  app.put('/navigation_surface/:navigation_surface_id', { config: {"adminPermission":"catalog.navigation_surface.update"} }, async (request, reply) => {
    const result = await controller.updateNavigationSurface(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/navigation_surface/:navigation_surface_id', { config: {"adminPermission":"catalog.navigation_surface.delete"} }, async (request, reply) => {
    const result = await controller.deleteNavigationSurface(app, request)
    return reply.send(result)
  })
}

export default NavigationSurfaceRoutes
