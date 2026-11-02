import type { BranchRequest } from './types/BranchRequest'
import type { BranchUpdateRequest } from './types/BranchUpdateRequest'
import type { BranchResponse } from './types/BranchResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { BranchController } from './BranchController'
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

export class BranchService implements BranchController {
      public async listBranch(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<BranchResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.org_branch.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        },
        {
          association: "orgTerritory",
          attributes: [
            "record_code",
            "territory_id"
          ],
        },
        {
          association: "platformCountry",
          attributes: [
            "record_code",
            "country_code"
          ],
        },
        {
          association: "platformCalendar",
          attributes: [
            "record_code",
            "calendar_id"
          ],
        },
        {
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<BranchResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createBranch(app: FastifyInstance, input: BranchRequest, request?: FastifyRequest): Promise<BranchResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.org_branch.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<BranchResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getBranchById(app: FastifyInstance, request?: FastifyRequest): Promise<BranchResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.org_branch.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        },
        {
          association: "orgTerritory",
          attributes: [
            "record_code",
            "territory_id"
          ],
        },
        {
          association: "platformCountry",
          attributes: [
            "record_code",
            "country_code"
          ],
        },
        {
          association: "platformCalendar",
          attributes: [
            "record_code",
            "calendar_id"
          ],
        },
        {
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        }
      ]);
      const { branch_id } = (request?.params ?? {}) as { branch_id?: string | number }
      if (branch_id === undefined || branch_id === '') throw httpError(400, 'branch_id is required')
      const row = await model.findByPk(branch_id, { include })
      if (!row) {
        throw httpError(404, 'org_branch not found')
      }
      return toApiAttributes<BranchResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateBranch(app: FastifyInstance, input: BranchUpdateRequest, request?: FastifyRequest): Promise<BranchResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.org_branch.schema(schema!);
      const { branch_id } = (request?.params ?? {}) as { branch_id?: string | number }
      if (branch_id === undefined || branch_id === '') throw httpError(400, 'branch_id is required')
      const row = await model.findByPk(branch_id)
      if (!row) {
        throw httpError(404, 'org_branch not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<BranchResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteBranch(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.org_branch.schema(schema!);
      const { branch_id } = (request?.params ?? {}) as { branch_id?: string | number }
      if (branch_id === undefined || branch_id === '') throw httpError(400, 'branch_id is required')
      const deletedCount = await model.destroy({ where: { branchId: branch_id } })
      if (deletedCount === 0) throw httpError(404, 'org_branch not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
