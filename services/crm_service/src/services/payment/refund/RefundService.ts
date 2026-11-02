import type { RefundRequest } from './types/RefundRequest'
import type { RefundUpdateRequest } from './types/RefundUpdateRequest'
import type { RefundResponse } from './types/RefundResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { RefundController } from './RefundController'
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

export class RefundService implements RefundController {
      public async listRefund(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<RefundResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_refund.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "paymentPayment",
          attributes: [
            "record_code",
            "payment_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<RefundResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createRefund(app: FastifyInstance, input: RefundRequest, request?: FastifyRequest): Promise<RefundResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_refund.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<RefundResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getRefundById(app: FastifyInstance, request?: FastifyRequest): Promise<RefundResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_refund.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "paymentPayment",
          attributes: [
            "record_code",
            "payment_id"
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
          association: "iamAppUser",
          attributes: [
            "record_code",
            "app_user_id"
          ],
        }
      ]);
      const { refund_id } = (request?.params ?? {}) as { refund_id?: string | number }
      if (refund_id === undefined || refund_id === '') throw httpError(400, 'refund_id is required')
      const row = await model.findByPk(refund_id, { include })
      if (!row) {
        throw httpError(404, 'payment_refund not found')
      }
      return toApiAttributes<RefundResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateRefund(app: FastifyInstance, input: RefundUpdateRequest, request?: FastifyRequest): Promise<RefundResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_refund.schema(schema!);
      const { refund_id } = (request?.params ?? {}) as { refund_id?: string | number }
      if (refund_id === undefined || refund_id === '') throw httpError(400, 'refund_id is required')
      const row = await model.findByPk(refund_id)
      if (!row) {
        throw httpError(404, 'payment_refund not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<RefundResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteRefund(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.payment_refund.schema(schema!);
      const { refund_id } = (request?.params ?? {}) as { refund_id?: string | number }
      if (refund_id === undefined || refund_id === '') throw httpError(400, 'refund_id is required')
      const deletedCount = await model.destroy({ where: { refundId: refund_id } })
      if (deletedCount === 0) throw httpError(404, 'payment_refund not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
