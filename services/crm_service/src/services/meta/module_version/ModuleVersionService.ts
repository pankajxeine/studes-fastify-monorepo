import type { ModuleVersionRequest } from './types/ModuleVersionRequest'
import type { ModuleVersionUpdateRequest } from './types/ModuleVersionUpdateRequest'
import type { ModuleVersionResponse } from './types/ModuleVersionResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ModuleVersionController } from './ModuleVersionController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludes } from '../../../core/helper/db_utils'
import { toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';
import { ModuleSchemaValidator } from '../../../utils/moduleSchemaValidator'

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class ModuleVersionService implements ModuleVersionController {
  public async listModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleVersionResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "metaModule",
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
        data: rows.map((row) => toApiAttributes<ListItem<ModuleVersionResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

  public async createModuleVersion(app: FastifyInstance, input: ModuleVersionRequest, request?: FastifyRequest): Promise<ModuleVersionResponse> {
    try {

      await ModuleSchemaValidator.validate(
        input.schema_json,
      );
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getModuleVersionById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleVersionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.meta_module_version.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "metaModule",
        }
      ]);
      const { module_version_id } = (request?.params ?? {}) as { module_version_id?: string | number }
      if (module_version_id === undefined || module_version_id === '') throw httpError(400, 'module_version_id is required')
      const row = await model.findByPk(module_version_id, { include })
      if (!row) {
        throw httpError(404, 'meta_module_version not found')
      }
      return toApiAttributes<ModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async updateModuleVersion(app: FastifyInstance, input: ModuleVersionUpdateRequest, request?: FastifyRequest): Promise<ModuleVersionResponse> {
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
      return toApiAttributes<ModuleVersionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async deleteModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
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
