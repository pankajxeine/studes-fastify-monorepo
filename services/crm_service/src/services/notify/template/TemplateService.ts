import type { TemplateRequest } from './types/TemplateRequest'
import type { TemplateUpdateRequest } from './types/TemplateUpdateRequest'
import type { TemplateResponse } from './types/TemplateResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TemplateController } from './TemplateController'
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

export class TemplateService implements TemplateController {
      public async listTemplate(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<TemplateResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.notify_template.schema(schema!);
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
        data: rows.map((row) => toApiAttributes<ListItem<TemplateResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createTemplate(app: FastifyInstance, input: TemplateRequest, request?: FastifyRequest): Promise<TemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.notify_template.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<TemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getTemplateById(app: FastifyInstance, request?: FastifyRequest): Promise<TemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.notify_template.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "catalogApplication",
          attributes: [
            "record_code",
            "application_id"
          ],
        }
      ]);
      const { template_id } = (request?.params ?? {}) as { template_id?: string | number }
      if (template_id === undefined || template_id === '') throw httpError(400, 'template_id is required')
      const row = await model.findByPk(template_id, { include })
      if (!row) {
        throw httpError(404, 'notify_template not found')
      }
      return toApiAttributes<TemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateTemplate(app: FastifyInstance, input: TemplateUpdateRequest, request?: FastifyRequest): Promise<TemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.notify_template.schema(schema!);
      const { template_id } = (request?.params ?? {}) as { template_id?: string | number }
      if (template_id === undefined || template_id === '') throw httpError(400, 'template_id is required')
      const row = await model.findByPk(template_id)
      if (!row) {
        throw httpError(404, 'notify_template not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<TemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteTemplate(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.notify_template.schema(schema!);
      const { template_id } = (request?.params ?? {}) as { template_id?: string | number }
      if (template_id === undefined || template_id === '') throw httpError(400, 'template_id is required')
      const deletedCount = await model.destroy({ where: { templateId: template_id } })
      if (deletedCount === 0) throw httpError(404, 'notify_template not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
