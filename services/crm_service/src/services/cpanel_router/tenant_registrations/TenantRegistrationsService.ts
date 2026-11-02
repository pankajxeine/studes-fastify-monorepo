import type { TenantRegistrationsRequest } from './types/TenantRegistrationsRequest'
import type { TenantRegistrationsUpdateRequest } from './types/TenantRegistrationsUpdateRequest'
import type { TenantRegistrationsResponse } from './types/TenantRegistrationsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TenantRegistrationsController } from './TenantRegistrationsController'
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
      const include = getIncludes(model, schema!, [
        {
          association: "domainsRoute",
          attributes: [
            "record_code",
            "route_id"
          ],
        }
      ]);
      const { registration_id } = (request?.params ?? {}) as { registration_id?: string | number }
      if (registration_id === undefined || registration_id === '') throw httpError(400, 'registration_id is required')
      const row = await model.findByPk(registration_id, { include })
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
