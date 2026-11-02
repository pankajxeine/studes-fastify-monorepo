import type { TenantRegistrationsRequest } from './types/TenantRegistrationsRequest'
import type { TenantRegistrationsUpdateRequest } from './types/TenantRegistrationsUpdateRequest'
import type { TenantRegistrationsResponse } from './types/TenantRegistrationsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface TenantRegistrationsController {
  listTenantRegistrations(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<TenantRegistrationsResponse[]>>>
  createTenantRegistrations(app: FastifyInstance, input: TenantRegistrationsRequest, request?: FastifyRequest): Promise<TenantRegistrationsResponse>
  getTenantRegistrationsById(app: FastifyInstance, request?: FastifyRequest): Promise<TenantRegistrationsResponse>
  updateTenantRegistrations(app: FastifyInstance, input: TenantRegistrationsUpdateRequest, request?: FastifyRequest): Promise<TenantRegistrationsResponse>
  deleteTenantRegistrations(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
