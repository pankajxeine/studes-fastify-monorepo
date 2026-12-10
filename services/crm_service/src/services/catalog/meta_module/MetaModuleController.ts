import type { MetaModuleRequest } from './types/MetaModuleRequest'
import type { MetaModuleUpdateRequest } from './types/MetaModuleUpdateRequest'
import type { MetaModuleResponse } from './types/MetaModuleResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface MetaModuleController {
  listMetaModule(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaModuleResponse[]>>>
  createMetaModule(app: FastifyInstance, input: MetaModuleRequest, request?: FastifyRequest): Promise<MetaModuleResponse>
  getMetaModuleById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaModuleResponse>
  updateMetaModule(app: FastifyInstance, input: MetaModuleUpdateRequest, request?: FastifyRequest): Promise<MetaModuleResponse>
  deleteMetaModule(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
