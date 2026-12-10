import type { EntitlementSnapshotRequest } from './types/EntitlementSnapshotRequest'
import type { EntitlementSnapshotUpdateRequest } from './types/EntitlementSnapshotUpdateRequest'
import type { EntitlementSnapshotResponse } from './types/EntitlementSnapshotResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { EntitlementSnapshotController } from './EntitlementSnapshotController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class EntitlementSnapshotService implements EntitlementSnapshotController {
      public async listEntitlementSnapshot(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<EntitlementSnapshotResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.entitlement_entitlement_snapshot.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<EntitlementSnapshotResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createEntitlementSnapshot(app: FastifyInstance, input: EntitlementSnapshotRequest, request?: FastifyRequest): Promise<EntitlementSnapshotResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.entitlement_entitlement_snapshot.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<EntitlementSnapshotResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getEntitlementSnapshotById(app: FastifyInstance, request?: FastifyRequest): Promise<EntitlementSnapshotResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.entitlement_entitlement_snapshot.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
          ],
        }
      ]);
      const { entitlement_snapshot_id } = (request?.params ?? {}) as { entitlement_snapshot_id?: string | number }
      if (entitlement_snapshot_id === undefined || entitlement_snapshot_id === '') throw httpError(400, 'entitlement_snapshot_id is required')
      const row = await model.findByPk(entitlement_snapshot_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'entitlement_entitlement_snapshot not found')
      }
      return toApiAttributes<EntitlementSnapshotResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateEntitlementSnapshot(app: FastifyInstance, input: EntitlementSnapshotUpdateRequest, request?: FastifyRequest): Promise<EntitlementSnapshotResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.entitlement_entitlement_snapshot.schema(schema!);
      const { entitlement_snapshot_id } = (request?.params ?? {}) as { entitlement_snapshot_id?: string | number }
      if (entitlement_snapshot_id === undefined || entitlement_snapshot_id === '') throw httpError(400, 'entitlement_snapshot_id is required')
      const row = await model.findByPk(entitlement_snapshot_id)
      if (!row) {
        throw httpError(404, 'entitlement_entitlement_snapshot not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<EntitlementSnapshotResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteEntitlementSnapshot(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.entitlement_entitlement_snapshot.schema(schema!);
      const { entitlement_snapshot_id } = (request?.params ?? {}) as { entitlement_snapshot_id?: string | number }
      if (entitlement_snapshot_id === undefined || entitlement_snapshot_id === '') throw httpError(400, 'entitlement_snapshot_id is required')
      const deletedCount = await model.destroy({ where: { entitlementSnapshotId: entitlement_snapshot_id } })
      if (deletedCount === 0) throw httpError(404, 'entitlement_entitlement_snapshot not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
