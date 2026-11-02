import type { MeterRequest } from './types/MeterRequest'
import type { MeterUpdateRequest } from './types/MeterUpdateRequest'
import type { MeterResponse } from './types/MeterResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MeterController } from './MeterController'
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

export class MeterService implements MeterController {
      public async listMeter(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MeterResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_meter.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "catalogFeature",
          attributes: [
            "record_code",
            "feature_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<MeterResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMeter(app: FastifyInstance, input: MeterRequest, request?: FastifyRequest): Promise<MeterResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_meter.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MeterResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMeterById(app: FastifyInstance, request?: FastifyRequest): Promise<MeterResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_meter.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "catalogFeature",
          attributes: [
            "record_code",
            "feature_id"
          ],
        }
      ]);
      const { meter_id } = (request?.params ?? {}) as { meter_id?: string | number }
      if (meter_id === undefined || meter_id === '') throw httpError(400, 'meter_id is required')
      const row = await model.findByPk(meter_id, { include })
      if (!row) {
        throw httpError(404, 'metering_meter not found')
      }
      return toApiAttributes<MeterResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMeter(app: FastifyInstance, input: MeterUpdateRequest, request?: FastifyRequest): Promise<MeterResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_meter.schema(schema!);
      const { meter_id } = (request?.params ?? {}) as { meter_id?: string | number }
      if (meter_id === undefined || meter_id === '') throw httpError(400, 'meter_id is required')
      const row = await model.findByPk(meter_id)
      if (!row) {
        throw httpError(404, 'metering_meter not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<MeterResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMeter(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.metering_meter.schema(schema!);
      const { meter_id } = (request?.params ?? {}) as { meter_id?: string | number }
      if (meter_id === undefined || meter_id === '') throw httpError(400, 'meter_id is required')
      const deletedCount = await model.destroy({ where: { meterId: meter_id } })
      if (deletedCount === 0) throw httpError(404, 'metering_meter not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
