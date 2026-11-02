import type { TicketRequest } from './types/TicketRequest'
import type { TicketUpdateRequest } from './types/TicketUpdateRequest'
import type { TicketResponse } from './types/TicketResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TicketController } from './TicketController'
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

export class TicketService implements TicketController {
      public async listTicket(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<TicketResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_ticket.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "crmAccount",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "crmContact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "catalogApplication",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "catalogModule",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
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
          association: "supportSlaPolicy",
          attributes: [
            "record_code",
            "sla_policy_id"
          ],
        },
        {
          association: "supportTicket",
          attributes: [
            "record_code",
            "ticket_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<TicketResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createTicket(app: FastifyInstance, input: TicketRequest, request?: FastifyRequest): Promise<TicketResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_ticket.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<TicketResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getTicketById(app: FastifyInstance, request?: FastifyRequest): Promise<TicketResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_ticket.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "crmAccount",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "crmContact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "catalogApplication",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "catalogModule",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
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
          association: "supportSlaPolicy",
          attributes: [
            "record_code",
            "sla_policy_id"
          ],
        },
        {
          association: "supportTicket",
          attributes: [
            "record_code",
            "ticket_id"
          ],
        }
      ]);
      const { ticket_id } = (request?.params ?? {}) as { ticket_id?: string | number }
      if (ticket_id === undefined || ticket_id === '') throw httpError(400, 'ticket_id is required')
      const row = await model.findByPk(ticket_id, { include })
      if (!row) {
        throw httpError(404, 'support_ticket not found')
      }
      return toApiAttributes<TicketResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateTicket(app: FastifyInstance, input: TicketUpdateRequest, request?: FastifyRequest): Promise<TicketResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_ticket.schema(schema!);
      const { ticket_id } = (request?.params ?? {}) as { ticket_id?: string | number }
      if (ticket_id === undefined || ticket_id === '') throw httpError(400, 'ticket_id is required')
      const row = await model.findByPk(ticket_id)
      if (!row) {
        throw httpError(404, 'support_ticket not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<TicketResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteTicket(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.support_ticket.schema(schema!);
      const { ticket_id } = (request?.params ?? {}) as { ticket_id?: string | number }
      if (ticket_id === undefined || ticket_id === '') throw httpError(400, 'ticket_id is required')
      const deletedCount = await model.destroy({ where: { ticketId: ticket_id } })
      if (deletedCount === 0) throw httpError(404, 'support_ticket not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
