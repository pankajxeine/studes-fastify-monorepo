import type { PayoutRequest } from './types/PayoutRequest'
import type { PayoutUpdateRequest } from './types/PayoutUpdateRequest'
import type { PayoutResponse } from './types/PayoutResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PayoutController } from './PayoutController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class PayoutService implements PayoutController {
      public async listPayout(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<PayoutResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commission_payout.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "salesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
          ],
        },
        {
          association: "currency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "approvedByUser",
          attributes: [
            "record_code",
            "app_user_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<PayoutResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createPayout(app: FastifyInstance, input: PayoutRequest, request?: FastifyRequest): Promise<PayoutResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commission_payout.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<PayoutResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getPayoutById(app: FastifyInstance, request?: FastifyRequest): Promise<PayoutResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commission_payout.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "salesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
          ],
        },
        {
          association: "currency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "approvedByUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        }
      ]);
      const { payout_id } = (request?.params ?? {}) as { payout_id?: string | number }
      if (payout_id === undefined || payout_id === '') throw httpError(400, 'payout_id is required')
      const row = await model.findByPk(payout_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'commission_payout not found')
      }
      return toApiAttributes<PayoutResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updatePayout(app: FastifyInstance, input: PayoutUpdateRequest, request?: FastifyRequest): Promise<PayoutResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commission_payout.schema(schema!);
      const { payout_id } = (request?.params ?? {}) as { payout_id?: string | number }
      if (payout_id === undefined || payout_id === '') throw httpError(400, 'payout_id is required')
      const row = await model.findByPk(payout_id)
      if (!row) {
        throw httpError(404, 'commission_payout not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<PayoutResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deletePayout(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commission_payout.schema(schema!);
      const { payout_id } = (request?.params ?? {}) as { payout_id?: string | number }
      if (payout_id === undefined || payout_id === '') throw httpError(400, 'payout_id is required')
      const deletedCount = await model.destroy({ where: { payoutId: payout_id } })
      if (deletedCount === 0) throw httpError(404, 'commission_payout not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
