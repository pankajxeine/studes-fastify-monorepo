import type { ModuleCategoryRequest } from './types/ModuleCategoryRequest'
import type { ModuleCategoryUpdateRequest } from './types/ModuleCategoryUpdateRequest'
import type { ModuleCategoryResponse } from './types/ModuleCategoryResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ModuleCategoryController } from './ModuleCategoryController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class ModuleCategoryService implements ModuleCategoryController {
      public async listModuleCategory(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleCategoryResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_category.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "parentCategory",
          attributes: [
            "record_code",
            "category_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<ModuleCategoryResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createModuleCategory(app: FastifyInstance, input: ModuleCategoryRequest, request?: FastifyRequest): Promise<ModuleCategoryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_category.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ModuleCategoryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getModuleCategoryById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleCategoryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_category.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "parentCategory",
          attributes: [
            "record_code",
            "category_id"
          ],
        }
      ]);
      const { category_id } = (request?.params ?? {}) as { category_id?: string | number }
      if (category_id === undefined || category_id === '') throw httpError(400, 'category_id is required')
      const row = await model.findByPk(category_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'catalog_module_category not found')
      }
      return toApiAttributes<ModuleCategoryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateModuleCategory(app: FastifyInstance, input: ModuleCategoryUpdateRequest, request?: FastifyRequest): Promise<ModuleCategoryResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_category.schema(schema!);
      const { category_id } = (request?.params ?? {}) as { category_id?: string | number }
      if (category_id === undefined || category_id === '') throw httpError(400, 'category_id is required')
      const row = await model.findByPk(category_id)
      if (!row) {
        throw httpError(404, 'catalog_module_category not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<ModuleCategoryResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteModuleCategory(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_category.schema(schema!);
      const { category_id } = (request?.params ?? {}) as { category_id?: string | number }
      if (category_id === undefined || category_id === '') throw httpError(400, 'category_id is required')
      const deletedCount = await model.destroy({ where: { categoryId: category_id } })
      if (deletedCount === 0) throw httpError(404, 'catalog_module_category not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
