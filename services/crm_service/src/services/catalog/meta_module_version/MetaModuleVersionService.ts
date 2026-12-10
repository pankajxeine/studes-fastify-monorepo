import type { MetaModuleVersionRequest } from './types/MetaModuleVersionRequest'
import type { MetaModuleVersionUpdateRequest } from './types/MetaModuleVersionUpdateRequest'
import type { MetaModuleVersionResponse } from './types/MetaModuleVersionResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MetaModuleVersionController } from './MetaModuleVersionController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class MetaModuleVersionService implements MetaModuleVersionController {
      public async listMetaModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetaModuleVersionResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<MetaModuleVersionResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMetaModuleVersion(app: FastifyInstance, input: MetaModuleVersionRequest, request?: FastifyRequest): Promise<MetaModuleVersionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MetaModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMetaModuleVersionById(app: FastifyInstance, request?: FastifyRequest): Promise<MetaModuleVersionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
          ],
        }
      ]);
      const { module_version_id } = (request?.params ?? {}) as { module_version_id?: string | number }
      if (module_version_id === undefined || module_version_id === '') throw httpError(400, 'module_version_id is required')
      const row = await model.findByPk(module_version_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'meta_module_version not found')
      }
      return toApiAttributes<MetaModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMetaModuleVersion(app: FastifyInstance, input: MetaModuleVersionUpdateRequest, request?: FastifyRequest): Promise<MetaModuleVersionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const { module_version_id } = (request?.params ?? {}) as { module_version_id?: string | number }
      if (module_version_id === undefined || module_version_id === '') throw httpError(400, 'module_version_id is required')
      const row = await model.findByPk(module_version_id)
      if (!row) {
        throw httpError(404, 'meta_module_version not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<MetaModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMetaModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const { module_version_id } = (request?.params ?? {}) as { module_version_id?: string | number }
      if (module_version_id === undefined || module_version_id === '') throw httpError(400, 'module_version_id is required')
      const deletedCount = await model.destroy({ where: { moduleVersionId: module_version_id } })
      if (deletedCount === 0) throw httpError(404, 'meta_module_version not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
