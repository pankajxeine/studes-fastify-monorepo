import type { SkeletonDbDetailsRequest } from './types/SkeletonDbDetailsRequest'
import type { SkeletonDbDetailsUpdateRequest } from './types/SkeletonDbDetailsUpdateRequest'
import type { SkeletonDbDetailsResponse } from './types/SkeletonDbDetailsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { SkeletonDbDetailsController } from './SkeletonDbDetailsController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class SkeletonDbDetailsService implements SkeletonDbDetailsController {
      public async listSkeletonDbDetails(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<SkeletonDbDetailsResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.skeleton_db_details.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const query = (request?.query ?? {}) as { page?: string | number; limit?: string | number }
      const parsePositiveInteger = (value: string | number | undefined, fallback: number) => {
        const parsed = Number(value)
        return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
      }
      const page = parsePositiveInteger(query.page, 1)
      const limit = Math.min(parsePositiveInteger(query.limit, 20), 100)
      const { count, rows } = await model.findAndCountAll({
        distinct: fieldSelection.include.length > 0,
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<SkeletonDbDetailsResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      }
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async createSkeletonDbDetails(app: FastifyInstance, input: SkeletonDbDetailsRequest, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.skeleton_db_details.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<SkeletonDbDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getSkeletonDbDetailsById(app: FastifyInstance, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.skeleton_db_details.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { skeleton_db_id } = (request?.params ?? {}) as { skeleton_db_id?: string | number }
      if (skeleton_db_id === undefined || skeleton_db_id === '') throw httpError(400, 'skeleton_db_id is required')
      const row = await model.findByPk(skeleton_db_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'skeleton_db_details not found')
      }
      return toApiAttributes<SkeletonDbDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateSkeletonDbDetails(app: FastifyInstance, input: SkeletonDbDetailsUpdateRequest, request?: FastifyRequest): Promise<SkeletonDbDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.skeleton_db_details.schema(schema!);
      const { skeleton_db_id } = (request?.params ?? {}) as { skeleton_db_id?: string | number }
      if (skeleton_db_id === undefined || skeleton_db_id === '') throw httpError(400, 'skeleton_db_id is required')
      const row = await model.findByPk(skeleton_db_id)
      if (!row) {
        throw httpError(404, 'skeleton_db_details not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<SkeletonDbDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteSkeletonDbDetails(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.skeleton_db_details.schema(schema!);
      const { skeleton_db_id } = (request?.params ?? {}) as { skeleton_db_id?: string | number }
      if (skeleton_db_id === undefined || skeleton_db_id === '') throw httpError(400, 'skeleton_db_id is required')
      const deletedCount = await model.destroy({ where: { skeletonDbId: skeleton_db_id } })
      if (deletedCount === 0) throw httpError(404, 'skeleton_db_details not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
