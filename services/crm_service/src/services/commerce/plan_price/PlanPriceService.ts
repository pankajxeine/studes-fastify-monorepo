import type { PlanPriceRequest } from './types/PlanPriceRequest'
import type { PlanPriceUpdateRequest } from './types/PlanPriceUpdateRequest'
import type { PlanPriceResponse } from './types/PlanPriceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PlanPriceController } from './PlanPriceController'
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

export class PlanPriceService implements PlanPriceController {
      public async listPlanPrice(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<PlanPriceResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_price.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commercePriceBook",
          attributes: [
            "record_code",
            "price_book_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<PlanPriceResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createPlanPrice(app: FastifyInstance, input: PlanPriceRequest, request?: FastifyRequest): Promise<PlanPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_price.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<PlanPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getPlanPriceById(app: FastifyInstance, request?: FastifyRequest): Promise<PlanPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_price.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commercePriceBook",
          attributes: [
            "record_code",
            "price_book_id"
          ],
        }
      ]);
      const { plan_price_id } = (request?.params ?? {}) as { plan_price_id?: string | number }
      if (plan_price_id === undefined || plan_price_id === '') throw httpError(400, 'plan_price_id is required')
      const row = await model.findByPk(plan_price_id, { include })
      if (!row) {
        throw httpError(404, 'commerce_plan_price not found')
      }
      return toApiAttributes<PlanPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updatePlanPrice(app: FastifyInstance, input: PlanPriceUpdateRequest, request?: FastifyRequest): Promise<PlanPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_price.schema(schema!);
      const { plan_price_id } = (request?.params ?? {}) as { plan_price_id?: string | number }
      if (plan_price_id === undefined || plan_price_id === '') throw httpError(400, 'plan_price_id is required')
      const row = await model.findByPk(plan_price_id)
      if (!row) {
        throw httpError(404, 'commerce_plan_price not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<PlanPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deletePlanPrice(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_price.schema(schema!);
      const { plan_price_id } = (request?.params ?? {}) as { plan_price_id?: string | number }
      if (plan_price_id === undefined || plan_price_id === '') throw httpError(400, 'plan_price_id is required')
      const deletedCount = await model.destroy({ where: { planPriceId: plan_price_id } })
      if (deletedCount === 0) throw httpError(404, 'commerce_plan_price not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
