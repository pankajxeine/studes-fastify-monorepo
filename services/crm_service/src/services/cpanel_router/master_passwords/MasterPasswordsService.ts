import type { MasterPasswordsRequest } from './types/MasterPasswordsRequest'
import type { MasterPasswordsUpdateRequest } from './types/MasterPasswordsUpdateRequest'
import type { MasterPasswordsResponse } from './types/MasterPasswordsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MasterPasswordsController } from './MasterPasswordsController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class MasterPasswordsService implements MasterPasswordsController {
      public async listMasterPasswords(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MasterPasswordsResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.master_passwords.schema(schema!);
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
        data: rows.map((row) => toApiAttributes<ListItem<MasterPasswordsResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createMasterPasswords(app: FastifyInstance, input: MasterPasswordsRequest, request?: FastifyRequest): Promise<MasterPasswordsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.master_passwords.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<MasterPasswordsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getMasterPasswordsById(app: FastifyInstance, request?: FastifyRequest): Promise<MasterPasswordsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.master_passwords.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { master_password_id } = (request?.params ?? {}) as { master_password_id?: string | number }
      if (master_password_id === undefined || master_password_id === '') throw httpError(400, 'master_password_id is required')
      const row = await model.findByPk(master_password_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'master_passwords not found')
      }
      return toApiAttributes<MasterPasswordsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateMasterPasswords(app: FastifyInstance, input: MasterPasswordsUpdateRequest, request?: FastifyRequest): Promise<MasterPasswordsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.master_passwords.schema(schema!);
      const { master_password_id } = (request?.params ?? {}) as { master_password_id?: string | number }
      if (master_password_id === undefined || master_password_id === '') throw httpError(400, 'master_password_id is required')
      const row = await model.findByPk(master_password_id)
      if (!row) {
        throw httpError(404, 'master_passwords not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<MasterPasswordsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteMasterPasswords(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.master_passwords.schema(schema!);
      const { master_password_id } = (request?.params ?? {}) as { master_password_id?: string | number }
      if (master_password_id === undefined || master_password_id === '') throw httpError(400, 'master_password_id is required')
      const deletedCount = await model.destroy({ where: { masterPasswordId: master_password_id } })
      if (deletedCount === 0) throw httpError(404, 'master_passwords not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
