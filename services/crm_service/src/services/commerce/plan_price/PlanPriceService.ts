import type { PlanPriceRequest } from './types/PlanPriceRequest'
import type { PlanPriceUpdateRequest } from './types/PlanPriceUpdateRequest'
import type { PlanPriceResponse } from './types/PlanPriceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PlanPriceController } from './PlanPriceController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "planVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "priceBook",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "planVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "priceBook",
          attributes: [
            "record_code",
            "price_book_id"
          ],
        }
      ]);
      const { plan_price_id } = (request?.params ?? {}) as { plan_price_id?: string | number }
      if (plan_price_id === undefined || plan_price_id === '') throw httpError(400, 'plan_price_id is required')
      const row = await model.findByPk(plan_price_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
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
