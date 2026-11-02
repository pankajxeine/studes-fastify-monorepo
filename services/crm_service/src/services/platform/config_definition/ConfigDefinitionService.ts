import type { ConfigDefinitionRequest } from './types/ConfigDefinitionRequest'
import type { ConfigDefinitionUpdateRequest } from './types/ConfigDefinitionUpdateRequest'
import type { ConfigDefinitionResponse } from './types/ConfigDefinitionResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ConfigDefinitionController } from './ConfigDefinitionController'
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

export class ConfigDefinitionService implements ConfigDefinitionController {
      public async listConfigDefinition(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ConfigDefinitionResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_config_definition.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "catalogApplication",
          attributes: [
            "record_code",
            "application_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<ConfigDefinitionResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createConfigDefinition(app: FastifyInstance, input: ConfigDefinitionRequest, request?: FastifyRequest): Promise<ConfigDefinitionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_config_definition.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ConfigDefinitionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getConfigDefinitionById(app: FastifyInstance, request?: FastifyRequest): Promise<ConfigDefinitionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_config_definition.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "catalogApplication",
          attributes: [
            "record_code",
            "application_id"
          ],
        }
      ]);
      const { config_definition_id } = (request?.params ?? {}) as { config_definition_id?: string | number }
      if (config_definition_id === undefined || config_definition_id === '') throw httpError(400, 'config_definition_id is required')
      const row = await model.findByPk(config_definition_id, { include })
      if (!row) {
        throw httpError(404, 'platform_config_definition not found')
      }
      return toApiAttributes<ConfigDefinitionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateConfigDefinition(app: FastifyInstance, input: ConfigDefinitionUpdateRequest, request?: FastifyRequest): Promise<ConfigDefinitionResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_config_definition.schema(schema!);
      const { config_definition_id } = (request?.params ?? {}) as { config_definition_id?: string | number }
      if (config_definition_id === undefined || config_definition_id === '') throw httpError(400, 'config_definition_id is required')
      const row = await model.findByPk(config_definition_id)
      if (!row) {
        throw httpError(404, 'platform_config_definition not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<ConfigDefinitionResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteConfigDefinition(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.platform_config_definition.schema(schema!);
      const { config_definition_id } = (request?.params ?? {}) as { config_definition_id?: string | number }
      if (config_definition_id === undefined || config_definition_id === '') throw httpError(400, 'config_definition_id is required')
      const deletedCount = await model.destroy({ where: { configDefinitionId: config_definition_id } })
      if (deletedCount === 0) throw httpError(404, 'platform_config_definition not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
