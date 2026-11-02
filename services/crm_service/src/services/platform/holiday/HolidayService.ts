import type { HolidayRequest } from './types/HolidayRequest'
import type { HolidayUpdateRequest } from './types/HolidayUpdateRequest'
import type { HolidayResponse } from './types/HolidayResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { HolidayController } from './HolidayController'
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

export class HolidayService implements HolidayController {
      public async listHoliday(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<HolidayResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_holiday.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCalendar",
          attributes: [
            "record_code",
            "calendar_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<HolidayResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createHoliday(app: FastifyInstance, input: HolidayRequest, request?: FastifyRequest): Promise<HolidayResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_holiday.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<HolidayResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getHolidayById(app: FastifyInstance, request?: FastifyRequest): Promise<HolidayResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_holiday.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "platformCalendar",
          attributes: [
            "record_code",
            "calendar_id"
          ],
        }
      ]);
      const { holiday_id } = (request?.params ?? {}) as { holiday_id?: string | number }
      if (holiday_id === undefined || holiday_id === '') throw httpError(400, 'holiday_id is required')
      const row = await model.findByPk(holiday_id, { include })
      if (!row) {
        throw httpError(404, 'platform_holiday not found')
      }
      return toApiAttributes<HolidayResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateHoliday(app: FastifyInstance, input: HolidayUpdateRequest, request?: FastifyRequest): Promise<HolidayResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_holiday.schema(schema!);
      const { holiday_id } = (request?.params ?? {}) as { holiday_id?: string | number }
      if (holiday_id === undefined || holiday_id === '') throw httpError(400, 'holiday_id is required')
      const row = await model.findByPk(holiday_id)
      if (!row) {
        throw httpError(404, 'platform_holiday not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<HolidayResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteHoliday(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_holiday.schema(schema!);
      const { holiday_id } = (request?.params ?? {}) as { holiday_id?: string | number }
      if (holiday_id === undefined || holiday_id === '') throw httpError(400, 'holiday_id is required')
      const deletedCount = await model.destroy({ where: { holidayId: holiday_id } })
      if (deletedCount === 0) throw httpError(404, 'platform_holiday not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
