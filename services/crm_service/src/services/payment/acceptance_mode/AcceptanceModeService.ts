import type { AcceptanceModeRequest } from './types/AcceptanceModeRequest'
import type { AcceptanceModeUpdateRequest } from './types/AcceptanceModeUpdateRequest'
import type { AcceptanceModeResponse } from './types/AcceptanceModeResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { AcceptanceModeController } from './AcceptanceModeController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class AcceptanceModeService implements AcceptanceModeController {
      public async listAcceptanceMode(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<AcceptanceModeResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_acceptance_mode.schema(schema!);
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
        data: rows.map((row) => toApiAttributes<ListItem<AcceptanceModeResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createAcceptanceMode(app: FastifyInstance, input: AcceptanceModeRequest, request?: FastifyRequest): Promise<AcceptanceModeResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_acceptance_mode.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<AcceptanceModeResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getAcceptanceModeById(app: FastifyInstance, request?: FastifyRequest): Promise<AcceptanceModeResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_acceptance_mode.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, []);
      const { acceptance_mode_id } = (request?.params ?? {}) as { acceptance_mode_id?: string | number }
      if (acceptance_mode_id === undefined || acceptance_mode_id === '') throw httpError(400, 'acceptance_mode_id is required')
      const row = await model.findByPk(acceptance_mode_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'payment_acceptance_mode not found')
      }
      return toApiAttributes<AcceptanceModeResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateAcceptanceMode(app: FastifyInstance, input: AcceptanceModeUpdateRequest, request?: FastifyRequest): Promise<AcceptanceModeResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_acceptance_mode.schema(schema!);
      const { acceptance_mode_id } = (request?.params ?? {}) as { acceptance_mode_id?: string | number }
      if (acceptance_mode_id === undefined || acceptance_mode_id === '') throw httpError(400, 'acceptance_mode_id is required')
      const row = await model.findByPk(acceptance_mode_id)
      if (!row) {
        throw httpError(404, 'payment_acceptance_mode not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<AcceptanceModeResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteAcceptanceMode(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_acceptance_mode.schema(schema!);
      const { acceptance_mode_id } = (request?.params ?? {}) as { acceptance_mode_id?: string | number }
      if (acceptance_mode_id === undefined || acceptance_mode_id === '') throw httpError(400, 'acceptance_mode_id is required')
      const deletedCount = await model.destroy({ where: { acceptanceModeId: acceptance_mode_id } })
      if (deletedCount === 0) throw httpError(404, 'payment_acceptance_mode not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
