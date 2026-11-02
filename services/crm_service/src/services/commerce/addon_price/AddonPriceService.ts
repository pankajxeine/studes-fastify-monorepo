import type { AddonPriceRequest } from './types/AddonPriceRequest'
import type { AddonPriceUpdateRequest } from './types/AddonPriceUpdateRequest'
import type { AddonPriceResponse } from './types/AddonPriceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { AddonPriceController } from './AddonPriceController'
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

export class AddonPriceService implements AddonPriceController {
      public async listAddonPrice(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<AddonPriceResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_addon_price.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commerceAddonVersion",
          attributes: [
            "record_code",
            "addon_version_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<AddonPriceResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createAddonPrice(app: FastifyInstance, input: AddonPriceRequest, request?: FastifyRequest): Promise<AddonPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_addon_price.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<AddonPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getAddonPriceById(app: FastifyInstance, request?: FastifyRequest): Promise<AddonPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_addon_price.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "commerceAddonVersion",
          attributes: [
            "record_code",
            "addon_version_id"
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
      const { addon_price_id } = (request?.params ?? {}) as { addon_price_id?: string | number }
      if (addon_price_id === undefined || addon_price_id === '') throw httpError(400, 'addon_price_id is required')
      const row = await model.findByPk(addon_price_id, { include })
      if (!row) {
        throw httpError(404, 'commerce_addon_price not found')
      }
      return toApiAttributes<AddonPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateAddonPrice(app: FastifyInstance, input: AddonPriceUpdateRequest, request?: FastifyRequest): Promise<AddonPriceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_addon_price.schema(schema!);
      const { addon_price_id } = (request?.params ?? {}) as { addon_price_id?: string | number }
      if (addon_price_id === undefined || addon_price_id === '') throw httpError(400, 'addon_price_id is required')
      const row = await model.findByPk(addon_price_id)
      if (!row) {
        throw httpError(404, 'commerce_addon_price not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<AddonPriceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteAddonPrice(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_addon_price.schema(schema!);
      const { addon_price_id } = (request?.params ?? {}) as { addon_price_id?: string | number }
      if (addon_price_id === undefined || addon_price_id === '') throw httpError(400, 'addon_price_id is required')
      const deletedCount = await model.destroy({ where: { addonPriceId: addon_price_id } })
      if (deletedCount === 0) throw httpError(404, 'commerce_addon_price not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
