import type { MetadataBootstrapResponse } from './types/MetadataBootstrapResponse'
import type { ModuleSummary } from './types/ModuleSummary'
import type { ModuleSchema } from './types/ModuleSchema'
import type { DatabaseInfo } from './types/DatabaseInfo'
import type { ApiConfiguration } from './types/ApiConfiguration'
import type { GridDefinition } from './types/GridDefinition'
import type { Form } from './types/Form'
import type { FormSection } from './types/FormSection'
import type { Field } from './types/Field'
import type { RequiredRule } from './types/RequiredRule'
import type { VisibilityRule } from './types/VisibilityRule'
import type { Lookup } from './types/Lookup'
import type { Workflow } from './types/Workflow'
import type { Lov } from './types/Lov'
import type { LookupItem } from './types/LookupItem'
import type { ModuleListResponse } from './types/ModuleListResponse'
import type { ModuleVersionListResponse } from './types/ModuleVersionListResponse'
import type { LovListResponse } from './types/LovListResponse'
import type { MetadataVersionResponse } from './types/MetadataVersionResponse'
import type { ImportTableRequest } from './types/ImportTableRequest'
import type { Error } from './types/Error'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../types/PaginatedResponse'

export interface MetadataController {
  getMetadataBootstrap(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetadataBootstrapResponse>>>
  getMetadataVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetadataVersionResponse>>>
  listModules(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleListResponse>>>
  createModule(app: FastifyInstance, input: ModuleSchema, request?: FastifyRequest): Promise<void>
  getModuleSchema(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleSchema>
  updateModuleSchema(app: FastifyInstance, input: ModuleSchema, request?: FastifyRequest): Promise<void>
  deleteModule(app: FastifyInstance, request?: FastifyRequest): Promise<void>
  publishModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void>
  listModuleVersions(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleVersionListResponse>
  getModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleSchema>
  importTable(app: FastifyInstance, input: ImportTableRequest, request?: FastifyRequest): Promise<ModuleSchema>
  listLovs(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<LovListResponse>>>
  createLov(app: FastifyInstance, input: Lov, request?: FastifyRequest): Promise<void>
  getLov(app: FastifyInstance, request?: FastifyRequest): Promise<void>
  updateLov(app: FastifyInstance, input: Lov, request?: FastifyRequest): Promise<void>
  deleteLov(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
