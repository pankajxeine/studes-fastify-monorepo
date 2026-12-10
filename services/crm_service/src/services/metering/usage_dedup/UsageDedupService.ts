import type { UsageDedupRequest } from './types/UsageDedupRequest'
import type { UsageDedupUpdateRequest } from './types/UsageDedupUpdateRequest'
import type { UsageDedupResponse } from './types/UsageDedupResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { UsageDedupController } from './UsageDedupController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class UsageDedupService implements UsageDedupController {
      public async listUsageDedup(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<UsageDedupResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_usage_dedup.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
          ],
        }
      ]);
      const query = (request?.query ?? {}) as { page?: string | number; limit?: string | number }
      const parsePositiveInteger = (value: string | number | undefined, fallback: number) => {
        const parsed = Number(value)
        return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
      }
      const page = parsePositiveInteger(query.page, 1)
      const limit = Math.min(parsePositiveInteger(query.limit, 20), 100)
      const { count, rows } = await model.findAndCountAll({
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<UsageDedupResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createUsageDedup(app: FastifyInstance, input: UsageDedupRequest, request?: FastifyRequest): Promise<UsageDedupResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_usage_dedup.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<UsageDedupResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getUsageDedupById(app: FastifyInstance, request?: FastifyRequest): Promise<UsageDedupResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_usage_dedup.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
          ],
        }
      ]);
      const { usage_dedup_id } = (request?.params ?? {}) as { usage_dedup_id?: string | number }
      if (usage_dedup_id === undefined || usage_dedup_id === '') throw httpError(400, 'usage_dedup_id is required')
      const row = await model.findByPk(usage_dedup_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'metering_usage_dedup not found')
      }
      return toApiAttributes<UsageDedupResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateUsageDedup(app: FastifyInstance, input: UsageDedupUpdateRequest, request?: FastifyRequest): Promise<UsageDedupResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_usage_dedup.schema(schema!);
      const { usage_dedup_id } = (request?.params ?? {}) as { usage_dedup_id?: string | number }
      if (usage_dedup_id === undefined || usage_dedup_id === '') throw httpError(400, 'usage_dedup_id is required')
      const row = await model.findByPk(usage_dedup_id)
      if (!row) {
        throw httpError(404, 'metering_usage_dedup not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<UsageDedupResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteUsageDedup(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_usage_dedup.schema(schema!);
      const { usage_dedup_id } = (request?.params ?? {}) as { usage_dedup_id?: string | number }
      if (usage_dedup_id === undefined || usage_dedup_id === '') throw httpError(400, 'usage_dedup_id is required')
      const deletedCount = await model.destroy({ where: { usageDedupId: usage_dedup_id } })
      if (deletedCount === 0) throw httpError(404, 'metering_usage_dedup not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
