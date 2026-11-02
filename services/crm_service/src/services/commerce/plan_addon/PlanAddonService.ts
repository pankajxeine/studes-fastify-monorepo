import type { PlanAddonRequest } from './types/PlanAddonRequest'
import type { PlanAddonUpdateRequest } from './types/PlanAddonUpdateRequest'
import type { PlanAddonResponse } from './types/PlanAddonResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PlanAddonController } from './PlanAddonController'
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

export class PlanAddonService implements PlanAddonController {
      public async listPlanAddon(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<PlanAddonResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_addon.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commerceAddon",
          attributes: [
            "record_code",
            "addon_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<PlanAddonResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createPlanAddon(app: FastifyInstance, input: PlanAddonRequest, request?: FastifyRequest): Promise<PlanAddonResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_addon.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<PlanAddonResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getPlanAddonById(app: FastifyInstance, request?: FastifyRequest): Promise<PlanAddonResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_addon.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commerceAddon",
          attributes: [
            "record_code",
            "addon_id"
          ],
        }
      ]);
      const { plan_addon_id } = (request?.params ?? {}) as { plan_addon_id?: string | number }
      if (plan_addon_id === undefined || plan_addon_id === '') throw httpError(400, 'plan_addon_id is required')
      const row = await model.findByPk(plan_addon_id, { include })
      if (!row) {
        throw httpError(404, 'commerce_plan_addon not found')
      }
      return toApiAttributes<PlanAddonResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updatePlanAddon(app: FastifyInstance, input: PlanAddonUpdateRequest, request?: FastifyRequest): Promise<PlanAddonResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_addon.schema(schema!);
      const { plan_addon_id } = (request?.params ?? {}) as { plan_addon_id?: string | number }
      if (plan_addon_id === undefined || plan_addon_id === '') throw httpError(400, 'plan_addon_id is required')
      const row = await model.findByPk(plan_addon_id)
      if (!row) {
        throw httpError(404, 'commerce_plan_addon not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<PlanAddonResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deletePlanAddon(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_plan_addon.schema(schema!);
      const { plan_addon_id } = (request?.params ?? {}) as { plan_addon_id?: string | number }
      if (plan_addon_id === undefined || plan_addon_id === '') throw httpError(400, 'plan_addon_id is required')
      const deletedCount = await model.destroy({ where: { planAddonId: plan_addon_id } })
      if (deletedCount === 0) throw httpError(404, 'commerce_plan_addon not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
