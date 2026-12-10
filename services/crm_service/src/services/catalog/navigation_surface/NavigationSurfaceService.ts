import type { NavigationSurfaceRequest } from './types/NavigationSurfaceRequest'
import type { NavigationSurfaceUpdateRequest } from './types/NavigationSurfaceUpdateRequest'
import type { NavigationSurfaceResponse } from './types/NavigationSurfaceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { NavigationSurfaceController } from './NavigationSurfaceController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class NavigationSurfaceService implements NavigationSurfaceController {
      public async listNavigationSurface(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<NavigationSurfaceResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_navigation_surface.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "navigation",
          attributes: [
            "record_code",
            "navigation_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<NavigationSurfaceResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createNavigationSurface(app: FastifyInstance, input: NavigationSurfaceRequest, request?: FastifyRequest): Promise<NavigationSurfaceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_navigation_surface.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<NavigationSurfaceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getNavigationSurfaceById(app: FastifyInstance, request?: FastifyRequest): Promise<NavigationSurfaceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_navigation_surface.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "navigation",
          attributes: [
            "record_code",
            "navigation_id"
          ],
        }
      ]);
      const { navigation_surface_id } = (request?.params ?? {}) as { navigation_surface_id?: string | number }
      if (navigation_surface_id === undefined || navigation_surface_id === '') throw httpError(400, 'navigation_surface_id is required')
      const row = await model.findByPk(navigation_surface_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'catalog_navigation_surface not found')
      }
      return toApiAttributes<NavigationSurfaceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateNavigationSurface(app: FastifyInstance, input: NavigationSurfaceUpdateRequest, request?: FastifyRequest): Promise<NavigationSurfaceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_navigation_surface.schema(schema!);
      const { navigation_surface_id } = (request?.params ?? {}) as { navigation_surface_id?: string | number }
      if (navigation_surface_id === undefined || navigation_surface_id === '') throw httpError(400, 'navigation_surface_id is required')
      const row = await model.findByPk(navigation_surface_id)
      if (!row) {
        throw httpError(404, 'catalog_navigation_surface not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<NavigationSurfaceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteNavigationSurface(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_navigation_surface.schema(schema!);
      const { navigation_surface_id } = (request?.params ?? {}) as { navigation_surface_id?: string | number }
      if (navigation_surface_id === undefined || navigation_surface_id === '') throw httpError(400, 'navigation_surface_id is required')
      const deletedCount = await model.destroy({ where: { navigationSurfaceId: navigation_surface_id } })
      if (deletedCount === 0) throw httpError(404, 'catalog_navigation_surface not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
