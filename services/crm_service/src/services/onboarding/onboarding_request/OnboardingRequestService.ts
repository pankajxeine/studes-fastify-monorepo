import type { OnboardingRequestRequest } from './types/OnboardingRequestRequest'
import type { OnboardingRequestUpdateRequest } from './types/OnboardingRequestUpdateRequest'
import type { OnboardingRequestResponse } from './types/OnboardingRequestResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { OnboardingRequestController } from './OnboardingRequestController'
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

export class OnboardingRequestService implements OnboardingRequestController {
      public async listOnboardingRequest(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<OnboardingRequestResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.onboarding_onboarding_request.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "crmAccount",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "crmOpportunity",
          attributes: [
            "record_code",
            "opportunity_id"
          ],
        },
        {
          association: "crmQuote",
          attributes: [
            "record_code",
            "quote_id"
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
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commercePlanPrice",
          attributes: [
            "record_code",
            "plan_price_id"
          ],
        },
        {
          association: "commerceCoupon",
          attributes: [
            "record_code",
            "coupon_id"
          ],
        },
        {
          association: "platformRegion",
          attributes: [
            "record_code",
            "region_code"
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
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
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
          association: "crmContact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "orgBranch",
          attributes: [
            "record_code",
            "branch_id"
          ],
        },
        {
          association: "partnerSalesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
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
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "tenancyTenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
          ],
        },
        {
          association: "subscriptionSubscription",
          attributes: [
            "record_code",
            "subscription_id"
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
        data: rows.map((row) => toApiAttributes<ListItem<OnboardingRequestResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createOnboardingRequest(app: FastifyInstance, input: OnboardingRequestRequest, request?: FastifyRequest): Promise<OnboardingRequestResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.onboarding_onboarding_request.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<OnboardingRequestResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getOnboardingRequestById(app: FastifyInstance, request?: FastifyRequest): Promise<OnboardingRequestResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.onboarding_onboarding_request.schema(schema!);
      const include = getIncludes(model, schema!, [
        {
          association: "crmAccount",
          attributes: [
            "record_code",
            "account_id"
          ],
        },
        {
          association: "crmOpportunity",
          attributes: [
            "record_code",
            "opportunity_id"
          ],
        },
        {
          association: "crmQuote",
          attributes: [
            "record_code",
            "quote_id"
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
          association: "commercePlanVersion",
          attributes: [
            "record_code",
            "plan_version_id"
          ],
        },
        {
          association: "commercePlanPrice",
          attributes: [
            "record_code",
            "plan_price_id"
          ],
        },
        {
          association: "commerceCoupon",
          attributes: [
            "record_code",
            "coupon_id"
          ],
        },
        {
          association: "platformRegion",
          attributes: [
            "record_code",
            "region_code"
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
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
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
          association: "crmContact",
          attributes: [
            "record_code",
            "contact_id"
          ],
        },
        {
          association: "orgBranch",
          attributes: [
            "record_code",
            "branch_id"
          ],
        },
        {
          association: "partnerSalesAgent",
          attributes: [
            "record_code",
            "sales_agent_id"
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
          association: "tenancyTenant",
          attributes: [
            "record_code",
            "tenant_id"
          ],
        },
        {
          association: "tenancyTenantApplication",
          attributes: [
            "record_code",
            "tenant_application_id"
          ],
        },
        {
          association: "subscriptionSubscription",
          attributes: [
            "record_code",
            "subscription_id"
          ],
        }
      ]);
      const { request_id } = (request?.params ?? {}) as { request_id?: string | number }
      if (request_id === undefined || request_id === '') throw httpError(400, 'request_id is required')
      const row = await model.findByPk(request_id, { include })
      if (!row) {
        throw httpError(404, 'onboarding_onboarding_request not found')
      }
      return toApiAttributes<OnboardingRequestResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateOnboardingRequest(app: FastifyInstance, input: OnboardingRequestUpdateRequest, request?: FastifyRequest): Promise<OnboardingRequestResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.onboarding_onboarding_request.schema(schema!);
      const { request_id } = (request?.params ?? {}) as { request_id?: string | number }
      if (request_id === undefined || request_id === '') throw httpError(400, 'request_id is required')
      const row = await model.findByPk(request_id)
      if (!row) {
        throw httpError(404, 'onboarding_onboarding_request not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<OnboardingRequestResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteOnboardingRequest(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.onboarding_onboarding_request.schema(schema!);
      const { request_id } = (request?.params ?? {}) as { request_id?: string | number }
      if (request_id === undefined || request_id === '') throw httpError(400, 'request_id is required')
      const deletedCount = await model.destroy({ where: { requestId: request_id } })
      if (deletedCount === 0) throw httpError(404, 'onboarding_onboarding_request not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
