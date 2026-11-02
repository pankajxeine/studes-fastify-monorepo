import type { ProvisioningRunsRequest } from './types/ProvisioningRunsRequest'
import type { ProvisioningRunsUpdateRequest } from './types/ProvisioningRunsUpdateRequest'
import type { ProvisioningRunsResponse } from './types/ProvisioningRunsResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ProvisioningRunsController } from './ProvisioningRunsController'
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

export class ProvisioningRunsService implements ProvisioningRunsController {
      public async listProvisioningRuns(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ProvisioningRunsResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.provisioning_runs.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "tenantRegistrations",
          attributes: [
            "record_code",
            "registration_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<ProvisioningRunsResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createProvisioningRuns(app: FastifyInstance, input: ProvisioningRunsRequest, request?: FastifyRequest): Promise<ProvisioningRunsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.provisioning_runs.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ProvisioningRunsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getProvisioningRunsById(app: FastifyInstance, request?: FastifyRequest): Promise<ProvisioningRunsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.provisioning_runs.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "tenantRegistrations",
          attributes: [
            "record_code",
            "registration_id"
          ],
        }
      ]);
      const { provisioning_run_id } = (request?.params ?? {}) as { provisioning_run_id?: string | number }
      if (provisioning_run_id === undefined || provisioning_run_id === '') throw httpError(400, 'provisioning_run_id is required')
      const row = await model.findByPk(provisioning_run_id, { include })
      if (!row) {
        throw httpError(404, 'provisioning_runs not found')
      }
      return toApiAttributes<ProvisioningRunsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateProvisioningRuns(app: FastifyInstance, input: ProvisioningRunsUpdateRequest, request?: FastifyRequest): Promise<ProvisioningRunsResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.provisioning_runs.schema(schema!);
      const { provisioning_run_id } = (request?.params ?? {}) as { provisioning_run_id?: string | number }
      if (provisioning_run_id === undefined || provisioning_run_id === '') throw httpError(400, 'provisioning_run_id is required')
      const row = await model.findByPk(provisioning_run_id)
      if (!row) {
        throw httpError(404, 'provisioning_runs not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<ProvisioningRunsResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteProvisioningRuns(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.provisioning_runs.schema(schema!);
      const { provisioning_run_id } = (request?.params ?? {}) as { provisioning_run_id?: string | number }
      if (provisioning_run_id === undefined || provisioning_run_id === '') throw httpError(400, 'provisioning_run_id is required')
      const deletedCount = await model.destroy({ where: { provisioningRunId: provisioning_run_id } })
      if (deletedCount === 0) throw httpError(404, 'provisioning_runs not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
