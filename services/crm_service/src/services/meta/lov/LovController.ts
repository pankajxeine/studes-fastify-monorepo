import type { LovRequest } from './types/LovRequest'
import type { LovUpdateRequest } from './types/LovUpdateRequest'
import type { LovResponse } from './types/LovResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface LovController {
  listLov(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<LovResponse[]>>>
  createLov(app: FastifyInstance, input: LovRequest, request?: FastifyRequest): Promise<LovResponse>
  getLovById(app: FastifyInstance, request?: FastifyRequest): Promise<LovResponse>
  updateLov(app: FastifyInstance, input: LovUpdateRequest, request?: FastifyRequest): Promise<LovResponse>
  deleteLov(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
