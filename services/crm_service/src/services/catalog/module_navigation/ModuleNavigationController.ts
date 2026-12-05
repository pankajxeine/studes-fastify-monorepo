import type { ModuleNavigationRequest } from './types/ModuleNavigationRequest'
import type { ModuleNavigationUpdateRequest } from './types/ModuleNavigationUpdateRequest'
import type { ModuleNavigationResponse } from './types/ModuleNavigationResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface ModuleNavigationController {
  listModuleNavigation(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleNavigationResponse[]>>>
  createModuleNavigation(app: FastifyInstance, input: ModuleNavigationRequest, request?: FastifyRequest): Promise<ModuleNavigationResponse>
  getModuleNavigationById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleNavigationResponse>
  updateModuleNavigation(app: FastifyInstance, input: ModuleNavigationUpdateRequest, request?: FastifyRequest): Promise<ModuleNavigationResponse>
  deleteModuleNavigation(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
