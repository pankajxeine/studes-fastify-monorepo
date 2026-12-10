import type { MetaModuleRequest } from './types/MetaModuleRequest'
import type { MetaModuleUpdateRequest } from './types/MetaModuleUpdateRequest'
import type { MetaModuleResponse } from './types/MetaModuleResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MetaModuleController } from './MetaModuleController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class MetaModuleService implements MetaModuleController {
      public async listMetaModule(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaModuleResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const query = (request?.query ?? {}) as { page?: string | number; limit?: string | number }
      const parsePositiveInteger = (value: string | number | undefined, fallback: number) => {
        const parsed = Number(value)
        return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
      }
      const page = parsePositiveInteger(query.page, 1)
      const limit = Math.min(parsePositiveInteger(query.limit, 20), 100)
      const { count, rows } = await model.findAndCountAll({
        distinct: fieldSelection.include.length > 0,
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<MetaModuleResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMetaModule(app: FastifyInstance, input: MetaModuleRequest, request?: FastifyRequest): Promise<MetaModuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MetaModuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMetaModuleById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaModuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { module_id } = (request?.params ?? {}) as { module_id?: string | number }
      if (module_id === undefined || module_id === '') throw httpError(400, 'module_id is required')
      const row = await model.findByPk(module_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'meta_module not found')
      }
      return toApiAttributes<MetaModuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMetaModule(app: FastifyInstance, input: MetaModuleUpdateRequest, request?: FastifyRequest): Promise<MetaModuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module.schema(schema!);
      const { module_id } = (request?.params ?? {}) as { module_id?: string | number }
      if (module_id === undefined || module_id === '') throw httpError(400, 'module_id is required')
      const row = await model.findByPk(module_id)
      if (!row) {
        throw httpError(404, 'meta_module not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<MetaModuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMetaModule(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module.schema(schema!);
      const { module_id } = (request?.params ?? {}) as { module_id?: string | number }
      if (module_id === undefined || module_id === '') throw httpError(400, 'module_id is required')
      const deletedCount = await model.destroy({ where: { moduleId: module_id } })
      if (deletedCount === 0) throw httpError(404, 'meta_module not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
