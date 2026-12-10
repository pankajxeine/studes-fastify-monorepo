import type { DunningPolicyRequest } from './types/DunningPolicyRequest'
import type { DunningPolicyUpdateRequest } from './types/DunningPolicyUpdateRequest'
import type { DunningPolicyResponse } from './types/DunningPolicyResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { DunningPolicyController } from './DunningPolicyController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class DunningPolicyService implements DunningPolicyController {
      public async listDunningPolicy(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<DunningPolicyResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_dunning_policy.schema(schema!);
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
        data: rows.map((row) => toApiAttributes<ListItem<DunningPolicyResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createDunningPolicy(app: FastifyInstance, input: DunningPolicyRequest, request?: FastifyRequest): Promise<DunningPolicyResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_dunning_policy.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<DunningPolicyResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getDunningPolicyById(app: FastifyInstance, request?: FastifyRequest): Promise<DunningPolicyResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_dunning_policy.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { dunning_policy_id } = (request?.params ?? {}) as { dunning_policy_id?: string | number }
      if (dunning_policy_id === undefined || dunning_policy_id === '') throw httpError(400, 'dunning_policy_id is required')
      const row = await model.findByPk(dunning_policy_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'billing_dunning_policy not found')
      }
      return toApiAttributes<DunningPolicyResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateDunningPolicy(app: FastifyInstance, input: DunningPolicyUpdateRequest, request?: FastifyRequest): Promise<DunningPolicyResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_dunning_policy.schema(schema!);
      const { dunning_policy_id } = (request?.params ?? {}) as { dunning_policy_id?: string | number }
      if (dunning_policy_id === undefined || dunning_policy_id === '') throw httpError(400, 'dunning_policy_id is required')
      const row = await model.findByPk(dunning_policy_id)
      if (!row) {
        throw httpError(404, 'billing_dunning_policy not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<DunningPolicyResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteDunningPolicy(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_dunning_policy.schema(schema!);
      const { dunning_policy_id } = (request?.params ?? {}) as { dunning_policy_id?: string | number }
      if (dunning_policy_id === undefined || dunning_policy_id === '') throw httpError(400, 'dunning_policy_id is required')
      const deletedCount = await model.destroy({ where: { dunningPolicyId: dunning_policy_id } })
      if (deletedCount === 0) throw httpError(404, 'billing_dunning_policy not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
