import type { ModuleCategoryRequest } from './types/ModuleCategoryRequest'
import type { ModuleCategoryUpdateRequest } from './types/ModuleCategoryUpdateRequest'
import type { ModuleCategoryResponse } from './types/ModuleCategoryResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface ModuleCategoryController {
  listModuleCategory(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleCategoryResponse[]>>>
  createModuleCategory(app: FastifyInstance, input: ModuleCategoryRequest, request?: FastifyRequest): Promise<ModuleCategoryResponse>
  getModuleCategoryById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleCategoryResponse>
  updateModuleCategory(app: FastifyInstance, input: ModuleCategoryUpdateRequest, request?: FastifyRequest): Promise<ModuleCategoryResponse>
  deleteModuleCategory(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
