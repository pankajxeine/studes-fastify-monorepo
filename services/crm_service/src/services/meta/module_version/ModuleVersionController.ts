import type { ModuleVersionRequest } from './types/ModuleVersionRequest'
import type { ModuleVersionUpdateRequest } from './types/ModuleVersionUpdateRequest'
import type { ModuleVersionResponse } from './types/ModuleVersionResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface ModuleVersionController {
  listModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleVersionResponse[]>>>
  createModuleVersion(app: FastifyInstance, input: ModuleVersionRequest, request?: FastifyRequest): Promise<ModuleVersionResponse>
  getModuleVersionById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleVersionResponse>
  updateModuleVersion(app: FastifyInstance, input: ModuleVersionUpdateRequest, request?: FastifyRequest): Promise<ModuleVersionResponse>
  deleteModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
