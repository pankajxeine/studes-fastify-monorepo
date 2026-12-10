import type { MigrationsDetailsRequest } from './types/MigrationsDetailsRequest'
import type { MigrationsDetailsUpdateRequest } from './types/MigrationsDetailsUpdateRequest'
import type { MigrationsDetailsResponse } from './types/MigrationsDetailsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MigrationsDetailsController } from './MigrationsDetailsController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class MigrationsDetailsService implements MigrationsDetailsController {
      public async listMigrationsDetails(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MigrationsDetailsResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.migrations_details.schema(schema!);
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
        data: rows.map((row) => toApiAttributes<ListItem<MigrationsDetailsResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMigrationsDetails(app: FastifyInstance, input: MigrationsDetailsRequest, request?: FastifyRequest): Promise<MigrationsDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.migrations_details.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MigrationsDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMigrationsDetailsById(app: FastifyInstance, request?: FastifyRequest): Promise<MigrationsDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.migrations_details.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { migration_id } = (request?.params ?? {}) as { migration_id?: string | number }
      if (migration_id === undefined || migration_id === '') throw httpError(400, 'migration_id is required')
      const row = await model.findByPk(migration_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'migrations_details not found')
      }
      return toApiAttributes<MigrationsDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMigrationsDetails(app: FastifyInstance, input: MigrationsDetailsUpdateRequest, request?: FastifyRequest): Promise<MigrationsDetailsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.migrations_details.schema(schema!);
      const { migration_id } = (request?.params ?? {}) as { migration_id?: string | number }
      if (migration_id === undefined || migration_id === '') throw httpError(400, 'migration_id is required')
      const row = await model.findByPk(migration_id)
      if (!row) {
        throw httpError(404, 'migrations_details not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<MigrationsDetailsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMigrationsDetails(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.migrations_details.schema(schema!);
      const { migration_id } = (request?.params ?? {}) as { migration_id?: string | number }
      if (migration_id === undefined || migration_id === '') throw httpError(400, 'migration_id is required')
      const deletedCount = await model.destroy({ where: { migrationId: migration_id } })
      if (deletedCount === 0) throw httpError(404, 'migrations_details not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
