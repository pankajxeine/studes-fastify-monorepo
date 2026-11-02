import type { MasterPasswordsRequest } from './types/MasterPasswordsRequest'
import type { MasterPasswordsUpdateRequest } from './types/MasterPasswordsUpdateRequest'
import type { MasterPasswordsResponse } from './types/MasterPasswordsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface MasterPasswordsController {
  listMasterPasswords(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MasterPasswordsResponse[]>>>
  createMasterPasswords(app: FastifyInstance, input: MasterPasswordsRequest, request?: FastifyRequest): Promise<MasterPasswordsResponse>
  getMasterPasswordsById(app: FastifyInstance, request?: FastifyRequest): Promise<MasterPasswordsResponse>
  updateMasterPasswords(app: FastifyInstance, input: MasterPasswordsUpdateRequest, request?: FastifyRequest): Promise<MasterPasswordsResponse>
  deleteMasterPasswords(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
