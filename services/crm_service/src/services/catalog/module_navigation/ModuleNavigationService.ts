import type { ModuleNavigationRequest } from './types/ModuleNavigationRequest'
import type { ModuleNavigationUpdateRequest } from './types/ModuleNavigationUpdateRequest'
import type { ModuleNavigationResponse } from './types/ModuleNavigationResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ModuleNavigationController } from './ModuleNavigationController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import { toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class ModuleNavigationService implements ModuleNavigationController {
  public async listModuleNavigation(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleNavigationResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_navigation.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        // {
        //   association: "application",
        //   attributes: [
        //     "record_code",
        //     "application_id"
        //   ],
        // },
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
        {
          association: "parentNavigation",
          attributes: [
            "record_code",
            "navigation_id"
          ],
        },
        {
          association: "catalogNavigationSurface",
          attributes: [
            "navigation_surface_id",
            "is_visible",
            "surface_code",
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
        data: rows.map((row) => toApiAttributes<ListItem<ModuleNavigationResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

  public async createModuleNavigation(app: FastifyInstance, input: ModuleNavigationRequest, request?: FastifyRequest): Promise<ModuleNavigationResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_navigation.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ModuleNavigationResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getModuleNavigationById(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleNavigationResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_navigation.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
        {
          association: "parentNavigation",
          attributes: [
            "record_code",
            "navigation_id"
          ],
        }
      ]);
      const { navigation_id } = (request?.params ?? {}) as { navigation_id?: string | number }
      if (navigation_id === undefined || navigation_id === '') throw httpError(400, 'navigation_id is required')
      const row = await model.findByPk(navigation_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'catalog_module_navigation not found')
      }
      return toApiAttributes<ModuleNavigationResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async updateModuleNavigation(app: FastifyInstance, input: ModuleNavigationUpdateRequest, request?: FastifyRequest): Promise<ModuleNavigationResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_navigation.schema(schema!);
      const { navigation_id } = (request?.params ?? {}) as { navigation_id?: string | number }
      if (navigation_id === undefined || navigation_id === '') throw httpError(400, 'navigation_id is required')
      const row = await model.findByPk(navigation_id)
      if (!row) {
        throw httpError(404, 'catalog_module_navigation not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<ModuleNavigationResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async deleteModuleNavigation(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module_navigation.schema(schema!);
      const { navigation_id } = (request?.params ?? {}) as { navigation_id?: string | number }
      if (navigation_id === undefined || navigation_id === '') throw httpError(400, 'navigation_id is required')
      const deletedCount = await model.destroy({ where: { navigationId: navigation_id } })
      if (deletedCount === 0) throw httpError(404, 'catalog_module_navigation not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
