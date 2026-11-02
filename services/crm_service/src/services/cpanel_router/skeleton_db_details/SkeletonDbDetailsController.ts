import type { SkeletonDbDetailsRequest } from './types/SkeletonDbDetailsRequest'
import type { SkeletonDbDetailsUpdateRequest } from './types/SkeletonDbDetailsUpdateRequest'
import type { SkeletonDbDetailsResponse } from './types/SkeletonDbDetailsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

export interface SkeletonDbDetailsController {
  listSkeletonDbDetails(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<SkeletonDbDetailsResponse[]>>>
  createSkeletonDbDetails(app: FastifyInstance, input: SkeletonDbDetailsRequest, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse>
  getSkeletonDbDetailsById(app: FastifyInstance, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse>
  updateSkeletonDbDetails(app: FastifyInstance, input: SkeletonDbDetailsUpdateRequest, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse>
  deleteSkeletonDbDetails(app: FastifyInstance, request?: FastifyRequest): Promise<void>
}
