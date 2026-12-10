import type { PriceBookRequest } from './types/PriceBookRequest'
import type { PriceBookUpdateRequest } from './types/PriceBookUpdateRequest'
import type { PriceBookResponse } from './types/PriceBookResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { PriceBookController } from './PriceBookController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "currency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "legalEntity",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "currency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        },
        {
          association: "legalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        }
      ]);
      const { price_book_id } = (request?.params ?? {}) as { price_book_id?: string | number }
      if (price_book_id === undefined || price_book_id === '') throw httpError(400, 'price_book_id is required')
      const row = await model.findByPk(price_book_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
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
