import type { PayoutRequest } from './types/PayoutRequest'
import type { PayoutUpdateRequest } from './types/PayoutUpdateRequest'
import type { PayoutResponse } from './types/PayoutResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PayoutController } from './PayoutController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export function getIncludes(
  model: any,
  schema: string,
  references: Array<{
    association: string
    attributes?: string[]
  }>
) {
  return references.map(ref => {
    const association = model.associations?.[ref.association]
    if (!association) {
      throw new Error(`Association "${ref.association}" not found`)
    }

    return {
      association: association.as,
      model: association.target.schema(schema),
      as: association.as,
      attributes: ref.attributes,
    }
  })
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
      const include = getIncludes(model, schema!, [
        {
          association: "partnerSalesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
          ],
        },
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "iamAppUser",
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
        include,
        distinct: true,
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
      const include = getIncludes(model, schema!, [
        {
          association: "partnerSalesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
          ],
        },
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        }
      ]);
      const { payout_id } = (request?.params ?? {}) as { payout_id?: string | number }
      if (payout_id === undefined || payout_id === '') throw httpError(400, 'payout_id is required')
      const row = await model.findByPk(payout_id, { include })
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
