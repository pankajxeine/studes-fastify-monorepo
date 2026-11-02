import type { DomainsRouteRequest } from './types/DomainsRouteRequest'
import type { DomainsRouteUpdateRequest } from './types/DomainsRouteUpdateRequest'
import type { DomainsRouteResponse } from './types/DomainsRouteResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { DomainsRouteController } from './DomainsRouteController'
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

export class DomainsRouteService implements DomainsRouteController {
      public async listDomainsRoute(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<DomainsRouteResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.domains_route.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "domainsRoute",
          attributes: [
            "record_code",
            "route_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<DomainsRouteResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createDomainsRoute(app: FastifyInstance, input: DomainsRouteRequest, request?: FastifyRequest): Promise<DomainsRouteResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.domains_route.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<DomainsRouteResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getDomainsRouteById(app: FastifyInstance, request?: FastifyRequest): Promise<DomainsRouteResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.domains_route.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "domainsRoute",
          attributes: [
            "record_code",
            "route_id"
          ],
        }
      ]);
      const { route_id } = (request?.params ?? {}) as { route_id?: string | number }
      if (route_id === undefined || route_id === '') throw httpError(400, 'route_id is required')
      const row = await model.findByPk(route_id, { include })
      if (!row) {
        throw httpError(404, 'domains_route not found')
      }
      return toApiAttributes<DomainsRouteResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateDomainsRoute(app: FastifyInstance, input: DomainsRouteUpdateRequest, request?: FastifyRequest): Promise<DomainsRouteResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.domains_route.schema(schema!);
      const { route_id } = (request?.params ?? {}) as { route_id?: string | number }
      if (route_id === undefined || route_id === '') throw httpError(400, 'route_id is required')
      const row = await model.findByPk(route_id)
      if (!row) {
        throw httpError(404, 'domains_route not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<DomainsRouteResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteDomainsRoute(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.domains_route.schema(schema!);
      const { route_id } = (request?.params ?? {}) as { route_id?: string | number }
      if (route_id === undefined || route_id === '') throw httpError(400, 'route_id is required')
      const deletedCount = await model.destroy({ where: { routeId: route_id } })
      if (deletedCount === 0) throw httpError(404, 'domains_route not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
