import type { TenantRegistrationsRequest } from './types/TenantRegistrationsRequest'
import type { TenantRegistrationsUpdateRequest } from './types/TenantRegistrationsUpdateRequest'
import type { TenantRegistrationsResponse } from './types/TenantRegistrationsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TenantRegistrationsController } from './TenantRegistrationsController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class TenantRegistrationsService implements TenantRegistrationsController {
      public async listTenantRegistrations(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<TenantRegistrationsResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.tenant_registrations.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "route",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<TenantRegistrationsResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createTenantRegistrations(app: FastifyInstance, input: TenantRegistrationsRequest, request?: FastifyRequest): Promise<TenantRegistrationsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.tenant_registrations.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<TenantRegistrationsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getTenantRegistrationsById(app: FastifyInstance, request?: FastifyRequest): Promise<TenantRegistrationsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.tenant_registrations.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "route",
          attributes: [
            "record_code",
            "route_id"
          ],
        }
      ]);
      const { registration_id } = (request?.params ?? {}) as { registration_id?: string | number }
      if (registration_id === undefined || registration_id === '') throw httpError(400, 'registration_id is required')
      const row = await model.findByPk(registration_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'tenant_registrations not found')
      }
      return toApiAttributes<TenantRegistrationsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateTenantRegistrations(app: FastifyInstance, input: TenantRegistrationsUpdateRequest, request?: FastifyRequest): Promise<TenantRegistrationsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.tenant_registrations.schema(schema!);
      const { registration_id } = (request?.params ?? {}) as { registration_id?: string | number }
      if (registration_id === undefined || registration_id === '') throw httpError(400, 'registration_id is required')
      const row = await model.findByPk(registration_id)
      if (!row) {
        throw httpError(404, 'tenant_registrations not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<TenantRegistrationsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteTenantRegistrations(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.tenant_registrations.schema(schema!);
      const { registration_id } = (request?.params ?? {}) as { registration_id?: string | number }
      if (registration_id === undefined || registration_id === '') throw httpError(400, 'registration_id is required')
      const deletedCount = await model.destroy({ where: { registrationId: registration_id } })
      if (deletedCount === 0) throw httpError(404, 'tenant_registrations not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
