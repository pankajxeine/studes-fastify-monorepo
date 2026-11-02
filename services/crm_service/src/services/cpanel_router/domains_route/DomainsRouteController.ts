import type { DomainsRouteRequest } from './types/DomainsRouteRequest'
import type { DomainsRouteUpdateRequest } from './types/DomainsRouteUpdateRequest'
import type { DomainsRouteResponse } from './types/DomainsRouteResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface DomainsRouteController {
  listDomainsRoute(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<DomainsRouteResponse[]>>>
  createDomainsRoute(app: FastifyInstance, input: DomainsRouteRequest, request?: FastifyRequest): Promise<DomainsRouteResponse>
  getDomainsRouteById(app: FastifyInstance, request?: FastifyRequest): Promise<DomainsRouteResponse>
  updateDomainsRoute(app: FastifyInstance, input: DomainsRouteUpdateRequest, request?: FastifyRequest): Promise<DomainsRouteResponse>
  deleteDomainsRoute(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
