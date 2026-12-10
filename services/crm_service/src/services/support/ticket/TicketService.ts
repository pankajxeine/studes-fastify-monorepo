import type { TicketRequest } from './types/TicketRequest'
import type { TicketUpdateRequest } from './types/TicketUpdateRequest'
import type { TicketResponse } from './types/TicketResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TicketController } from './TicketController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "account",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "contact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
        {
          association: "queue",
          attributes: [
            "record_code",
            "queue_id"
          ],
        },
        {
          association: "assigneeUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        },
        {
          association: "slaPolicy",
          attributes: [
            "record_code",
            "sla_policy_id"
          ],
        },
        {
          association: "parentTicket",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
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
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "tenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "account",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "contact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        },
        {
          association: "module",
          attributes: [
            "record_code",
            "module_id"
          ],
        },
        {
          association: "queue",
          attributes: [
            "record_code",
            "queue_id"
          ],
        },
        {
          association: "assigneeUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        },
        {
          association: "slaPolicy",
          attributes: [
            "record_code",
            "sla_policy_id"
          ],
        },
        {
          association: "parentTicket",
          attributes: [
            "record_code",
            "ticket_id"
          ],
        }
      ]);
      const { ticket_id } = (request?.params ?? {}) as { ticket_id?: string | number }
      if (ticket_id === undefined || ticket_id === '') throw httpError(400, 'ticket_id is required')
      const row = await model.findByPk(ticket_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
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
