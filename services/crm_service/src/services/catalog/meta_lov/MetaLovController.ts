import type { MetaLovRequest } from './types/MetaLovRequest'
import type { MetaLovUpdateRequest } from './types/MetaLovUpdateRequest'
import type { MetaLovResponse } from './types/MetaLovResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface MetaLovController {
  listMetaLov(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaLovResponse[]>>>
  createMetaLov(app: FastifyInstance, input: MetaLovRequest, request?: FastifyRequest): Promise<MetaLovResponse>
  getMetaLovById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaLovResponse>
  updateMetaLov(app: FastifyInstance, input: MetaLovUpdateRequest, request?: FastifyRequest): Promise<MetaLovResponse>
  deleteMetaLov(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
