import type { InvoiceRequest } from './types/InvoiceRequest'
import type { InvoiceUpdateRequest } from './types/InvoiceUpdateRequest'
import type { InvoiceResponse } from './types/InvoiceResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { InvoiceController } from './InvoiceController'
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

export class InvoiceService implements InvoiceController {
      public async listInvoice(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<InvoiceResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_invoice.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "billingBillingAccount",
          attributes: [
            "record_code",
            "billing_account_id"
          ],
        },
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        },
        {
          association: "subscriptionSubscription",
          attributes: [
            "record_code",
            "subscription_id"
          ],
        },
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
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
        data: rows.map((row) => toApiAttributes<ListItem<InvoiceResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createInvoice(app: FastifyInstance, input: InvoiceRequest, request?: FastifyRequest): Promise<InvoiceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_invoice.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<InvoiceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getInvoiceById(app: FastifyInstance, request?: FastifyRequest): Promise<InvoiceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_invoice.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "billingBillingAccount",
          attributes: [
            "record_code",
            "billing_account_id"
          ],
        },
        {
          association: "orgLegalEntity",
          attributes: [
            "record_code",
            "legal_entity_id"
          ],
        },
        {
          association: "subscriptionSubscription",
          attributes: [
            "record_code",
            "subscription_id"
          ],
        },
        {
          association: "platformCurrency",
          attributes: [
            "record_code",
            "currency_code"
          ],
        }
      ]);
      const { invoice_id } = (request?.params ?? {}) as { invoice_id?: string | number }
      if (invoice_id === undefined || invoice_id === '') throw httpError(400, 'invoice_id is required')
      const row = await model.findByPk(invoice_id, { include })
      if (!row) {
        throw httpError(404, 'billing_invoice not found')
      }
      return toApiAttributes<InvoiceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateInvoice(app: FastifyInstance, input: InvoiceUpdateRequest, request?: FastifyRequest): Promise<InvoiceResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_invoice.schema(schema!);
      const { invoice_id } = (request?.params ?? {}) as { invoice_id?: string | number }
      if (invoice_id === undefined || invoice_id === '') throw httpError(400, 'invoice_id is required')
      const row = await model.findByPk(invoice_id)
      if (!row) {
        throw httpError(404, 'billing_invoice not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<InvoiceResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteInvoice(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.billing_invoice.schema(schema!);
      const { invoice_id } = (request?.params ?? {}) as { invoice_id?: string | number }
      if (invoice_id === undefined || invoice_id === '') throw httpError(400, 'invoice_id is required')
      const deletedCount = await model.destroy({ where: { invoiceId: invoice_id } })
      if (deletedCount === 0) throw httpError(404, 'billing_invoice not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
