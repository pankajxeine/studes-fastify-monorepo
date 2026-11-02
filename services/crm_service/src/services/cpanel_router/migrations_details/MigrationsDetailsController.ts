import type { MigrationsDetailsRequest } from './types/MigrationsDetailsRequest'
import type { MigrationsDetailsUpdateRequest } from './types/MigrationsDetailsUpdateRequest'
import type { MigrationsDetailsResponse } from './types/MigrationsDetailsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface MigrationsDetailsController {
  listMigrationsDetails(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MigrationsDetailsResponse[]>>>
  createMigrationsDetails(app: FastifyInstance, input: MigrationsDetailsRequest, request?: FastifyRequest): Promise<MigrationsDetailsResponse>
  getMigrationsDetailsById(app: FastifyInstance, request?: FastifyRequest): Promise<MigrationsDetailsResponse>
  updateMigrationsDetails(app: FastifyInstance, input: MigrationsDetailsUpdateRequest, request?: FastifyRequest): Promise<MigrationsDetailsResponse>
  deleteMigrationsDetails(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
