import type { PriceBookRequest } from './types/PriceBookRequest'
import type { PriceBookUpdateRequest } from './types/PriceBookUpdateRequest'
import type { PriceBookResponse } from './types/PriceBookResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PriceBookController } from './PriceBookController'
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

export class PriceBookService implements PriceBookController {
      public async listPriceBook(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<PriceBookResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_price_book.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<PriceBookResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createPriceBook(app: FastifyInstance, input: PriceBookRequest, request?: FastifyRequest): Promise<PriceBookResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_price_book.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<PriceBookResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getPriceBookById(app: FastifyInstance, request?: FastifyRequest): Promise<PriceBookResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_price_book.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        }
      ]);
      const { price_book_id } = (request?.params ?? {}) as { price_book_id?: string | number }
      if (price_book_id === undefined || price_book_id === '') throw httpError(400, 'price_book_id is required')
      const row = await model.findByPk(price_book_id, { include })
      if (!row) {
        throw httpError(404, 'commerce_price_book not found')
      }
      return toApiAttributes<PriceBookResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updatePriceBook(app: FastifyInstance, input: PriceBookUpdateRequest, request?: FastifyRequest): Promise<PriceBookResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_price_book.schema(schema!);
      const { price_book_id } = (request?.params ?? {}) as { price_book_id?: string | number }
      if (price_book_id === undefined || price_book_id === '') throw httpError(400, 'price_book_id is required')
      const row = await model.findByPk(price_book_id)
      if (!row) {
        throw httpError(404, 'commerce_price_book not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<PriceBookResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deletePriceBook(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.commerce_price_book.schema(schema!);
      const { price_book_id } = (request?.params ?? {}) as { price_book_id?: string | number }
      if (price_book_id === undefined || price_book_id === '') throw httpError(400, 'price_book_id is required')
      const deletedCount = await model.destroy({ where: { priceBookId: price_book_id } })
      if (deletedCount === 0) throw httpError(404, 'commerce_price_book not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
