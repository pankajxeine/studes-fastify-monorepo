import type { LovRequest } from './types/LovRequest'
import type { LovUpdateRequest } from './types/LovUpdateRequest'
import type { LovResponse } from './types/LovResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { LovController } from './LovController'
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

export class LovService implements LovController {
      public async listLov(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<LovResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "metaLov",
          attributes: [
            "record_code",
            "lov_type"
          ],
        },
        {
          association: "metaLov",
          attributes: [
            "record_code",
            "lov_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<LovResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createLov(app: FastifyInstance, input: LovRequest, request?: FastifyRequest): Promise<LovResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<LovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getLovById(app: FastifyInstance, request?: FastifyRequest): Promise<LovResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "metaLov",
          attributes: [
            "record_code",
            "lov_type"
          ],
        },
        {
          association: "metaLov",
          attributes: [
            "record_code",
            "lov_id"
          ],
        }
      ]);
      const { lov_id } = (request?.params ?? {}) as { lov_id?: string | number }
      if (lov_id === undefined || lov_id === '') throw httpError(400, 'lov_id is required')
      const row = await model.findByPk(lov_id, { include })
      if (!row) {
        throw httpError(404, 'meta_lov not found')
      }
      return toApiAttributes<LovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateLov(app: FastifyInstance, input: LovUpdateRequest, request?: FastifyRequest): Promise<LovResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const { lov_id } = (request?.params ?? {}) as { lov_id?: string | number }
      if (lov_id === undefined || lov_id === '') throw httpError(400, 'lov_id is required')
      const row = await model.findByPk(lov_id)
      if (!row) {
        throw httpError(404, 'meta_lov not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<LovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteLov(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const { lov_id } = (request?.params ?? {}) as { lov_id?: string | number }
      if (lov_id === undefined || lov_id === '') throw httpError(400, 'lov_id is required')
      const deletedCount = await model.destroy({ where: { lovId: lov_id } })
      if (deletedCount === 0) throw httpError(404, 'meta_lov not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
