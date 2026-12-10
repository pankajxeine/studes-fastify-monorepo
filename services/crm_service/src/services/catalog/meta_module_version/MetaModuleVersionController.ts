import type { MetaModuleVersionRequest } from './types/MetaModuleVersionRequest'
import type { MetaModuleVersionUpdateRequest } from './types/MetaModuleVersionUpdateRequest'
import type { MetaModuleVersionResponse } from './types/MetaModuleVersionResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface MetaModuleVersionController {
  listMetaModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaModuleVersionResponse[]>>>
  createMetaModuleVersion(app: FastifyInstance, input: MetaModuleVersionRequest, request?: FastifyRequest): Promise<MetaModuleVersionResponse>
  getMetaModuleVersionById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaModuleVersionResponse>
  updateMetaModuleVersion(app: FastifyInstance, input: MetaModuleVersionUpdateRequest, request?: FastifyRequest): Promise<MetaModuleVersionResponse>
  deleteMetaModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
