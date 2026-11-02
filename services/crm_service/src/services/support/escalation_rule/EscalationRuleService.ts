import type { EscalationRuleRequest } from './types/EscalationRuleRequest'
import type { EscalationRuleUpdateRequest } from './types/EscalationRuleUpdateRequest'
import type { EscalationRuleResponse } from './types/EscalationRuleResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { EscalationRuleController } from './EscalationRuleController'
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

export class EscalationRuleService implements EscalationRuleController {
      public async listEscalationRule(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<EscalationRuleResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_escalation_rule.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "supportQueue",
          attributes: [
            "record_code",
            "queue_id"
          ],
        },
        {
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        },
        {
          association: "supportQueue",
          attributes: [
            "record_code",
            "queue_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<EscalationRuleResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createEscalationRule(app: FastifyInstance, input: EscalationRuleRequest, request?: FastifyRequest): Promise<EscalationRuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_escalation_rule.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<EscalationRuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getEscalationRuleById(app: FastifyInstance, request?: FastifyRequest): Promise<EscalationRuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_escalation_rule.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "supportQueue",
          attributes: [
            "record_code",
            "queue_id"
          ],
        },
        {
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        },
        {
          association: "supportQueue",
          attributes: [
            "record_code",
            "queue_id"
          ],
        }
      ]);
      const { escalation_rule_id } = (request?.params ?? {}) as { escalation_rule_id?: string | number }
      if (escalation_rule_id === undefined || escalation_rule_id === '') throw httpError(400, 'escalation_rule_id is required')
      const row = await model.findByPk(escalation_rule_id, { include })
      if (!row) {
        throw httpError(404, 'support_escalation_rule not found')
      }
      return toApiAttributes<EscalationRuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateEscalationRule(app: FastifyInstance, input: EscalationRuleUpdateRequest, request?: FastifyRequest): Promise<EscalationRuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_escalation_rule.schema(schema!);
      const { escalation_rule_id } = (request?.params ?? {}) as { escalation_rule_id?: string | number }
      if (escalation_rule_id === undefined || escalation_rule_id === '') throw httpError(400, 'escalation_rule_id is required')
      const row = await model.findByPk(escalation_rule_id)
      if (!row) {
        throw httpError(404, 'support_escalation_rule not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<EscalationRuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteEscalationRule(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_escalation_rule.schema(schema!);
      const { escalation_rule_id } = (request?.params ?? {}) as { escalation_rule_id?: string | number }
      if (escalation_rule_id === undefined || escalation_rule_id === '') throw httpError(400, 'escalation_rule_id is required')
      const deletedCount = await model.destroy({ where: { escalationRuleId: escalation_rule_id } })
      if (deletedCount === 0) throw httpError(404, 'support_escalation_rule not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
