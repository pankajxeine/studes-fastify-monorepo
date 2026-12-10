import type { MetaLovRequest } from './types/MetaLovRequest'
import type { MetaLovUpdateRequest } from './types/MetaLovUpdateRequest'
import type { MetaLovResponse } from './types/MetaLovResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MetaLovController } from './MetaLovController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class MetaLovService implements MetaLovController {
      public async listMetaLov(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaLovResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "lovType",
          attributes: [
            "record_code",
            "lov_type"
          ],
        },
        {
          association: "parent",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<MetaLovResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMetaLov(app: FastifyInstance, input: MetaLovRequest, request?: FastifyRequest): Promise<MetaLovResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MetaLovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMetaLovById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaLovResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_lov.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "lovType",
          attributes: [
            "record_code",
            "lov_type"
          ],
        },
        {
          association: "parent",
          attributes: [
            "record_code",
            "lov_id"
          ],
        }
      ]);
      const { lov_id } = (request?.params ?? {}) as { lov_id?: string | number }
      if (lov_id === undefined || lov_id === '') throw httpError(400, 'lov_id is required')
      const row = await model.findByPk(lov_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'meta_lov not found')
      }
      return toApiAttributes<MetaLovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMetaLov(app: FastifyInstance, input: MetaLovUpdateRequest, request?: FastifyRequest): Promise<MetaLovResponse> {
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
      return toApiAttributes<MetaLovResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMetaLov(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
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
