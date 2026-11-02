import type { CountryRequest } from './types/CountryRequest'
import type { CountryUpdateRequest } from './types/CountryUpdateRequest'
import type { CountryResponse } from './types/CountryResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { CountryController } from './CountryController'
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

export class CountryService implements CountryController {
      public async listCountry(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<CountryResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_country.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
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
        data: rows.map((row) => toApiAttributes<ListItem<CountryResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createCountry(app: FastifyInstance, input: CountryRequest, request?: FastifyRequest): Promise<CountryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_country.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<CountryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getCountryById(app: FastifyInstance, request?: FastifyRequest): Promise<CountryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_country.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        }
      ]);
      const { country_id } = (request?.params ?? {}) as { country_id?: string | number }
      if (country_id === undefined || country_id === '') throw httpError(400, 'country_id is required')
      const row = await model.findByPk(country_id, { include })
      if (!row) {
        throw httpError(404, 'platform_country not found')
      }
      return toApiAttributes<CountryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateCountry(app: FastifyInstance, input: CountryUpdateRequest, request?: FastifyRequest): Promise<CountryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_country.schema(schema!);
      const { country_id } = (request?.params ?? {}) as { country_id?: string | number }
      if (country_id === undefined || country_id === '') throw httpError(400, 'country_id is required')
      const row = await model.findByPk(country_id)
      if (!row) {
        throw httpError(404, 'platform_country not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<CountryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteCountry(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_country.schema(schema!);
      const { country_id } = (request?.params ?? {}) as { country_id?: string | number }
      if (country_id === undefined || country_id === '') throw httpError(400, 'country_id is required')
      const deletedCount = await model.destroy({ where: { countryId: country_id } })
      if (deletedCount === 0) throw httpError(404, 'platform_country not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
