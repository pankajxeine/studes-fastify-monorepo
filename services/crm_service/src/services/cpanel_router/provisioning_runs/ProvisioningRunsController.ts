import type { ProvisioningRunsRequest } from './types/ProvisioningRunsRequest'
import type { ProvisioningRunsUpdateRequest } from './types/ProvisioningRunsUpdateRequest'
import type { ProvisioningRunsResponse } from './types/ProvisioningRunsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface ProvisioningRunsController {
  listProvisioningRuns(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ProvisioningRunsResponse[]>>>
  createProvisioningRuns(app: FastifyInstance, input: ProvisioningRunsRequest, request?: FastifyRequest): Promise<ProvisioningRunsResponse>
  getProvisioningRunsById(app: FastifyInstance, request?: FastifyRequest): Promise<ProvisioningRunsResponse>
  updateProvisioningRuns(app: FastifyInstance, input: ProvisioningRunsUpdateRequest, request?: FastifyRequest): Promise<ProvisioningRunsResponse>
  deleteProvisioningRuns(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
