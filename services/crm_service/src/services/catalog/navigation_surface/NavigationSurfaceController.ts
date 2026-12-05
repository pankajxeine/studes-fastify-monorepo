import type { NavigationSurfaceRequest } from './types/NavigationSurfaceRequest'
import type { NavigationSurfaceUpdateRequest } from './types/NavigationSurfaceUpdateRequest'
import type { NavigationSurfaceResponse } from './types/NavigationSurfaceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface NavigationSurfaceController {
  listNavigationSurface(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<NavigationSurfaceResponse[]>>>
  createNavigationSurface(app: FastifyInstance, input: NavigationSurfaceRequest, request?: FastifyRequest): Promise<NavigationSurfaceResponse>
  getNavigationSurfaceById(app: FastifyInstance, request?: FastifyRequest): Promise<NavigationSurfaceResponse>
  updateNavigationSurface(app: FastifyInstance, input: NavigationSurfaceUpdateRequest, request?: FastifyRequest): Promise<NavigationSurfaceResponse>
  deleteNavigationSurface(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
