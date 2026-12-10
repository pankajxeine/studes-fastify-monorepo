import type { TenantRoleTemplateRequest } from './types/TenantRoleTemplateRequest'
import type { TenantRoleTemplateUpdateRequest } from './types/TenantRoleTemplateUpdateRequest'
import type { TenantRoleTemplateResponse } from './types/TenantRoleTemplateResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { TenantRoleTemplateController } from './TenantRoleTemplateController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import {toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class TenantRoleTemplateService implements TenantRoleTemplateController {
      public async listTenantRoleTemplate(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<TenantRoleTemplateResponse[]>>> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_tenant_role_template.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "application",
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
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
        limit,
        offset: (page - 1) * limit,
      })
      return {
        data: rows.map((row) => toApiAttributes<ListItem<TenantRoleTemplateResponse[]>>(row.get({ plain: true }) as Record<string, unknown>)),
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

      public async createTenantRoleTemplate(app: FastifyInstance, input: TenantRoleTemplateRequest, request?: FastifyRequest): Promise<TenantRoleTemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_tenant_role_template.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<TenantRoleTemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async getTenantRoleTemplateById(app: FastifyInstance, request?: FastifyRequest): Promise<TenantRoleTemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_tenant_role_template.schema(schema!);
      const fieldSelection = getIncludesFromQuery(model, schema!, (request?.query ?? {}) as Record<string, unknown>, [
        {
          association: "application",
          attributes: [
            "record_code",
            "application_id"
          ],
        }
      ]);
      const { tenant_role_template_id } = (request?.params ?? {}) as { tenant_role_template_id?: string | number }
      if (tenant_role_template_id === undefined || tenant_role_template_id === '') throw httpError(400, 'tenant_role_template_id is required')
      const row = await model.findByPk(tenant_role_template_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      })
      if (!row) {
        throw httpError(404, 'catalog_tenant_role_template not found')
      }
      return toApiAttributes<TenantRoleTemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async updateTenantRoleTemplate(app: FastifyInstance, input: TenantRoleTemplateUpdateRequest, request?: FastifyRequest): Promise<TenantRoleTemplateResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_tenant_role_template.schema(schema!);
      const { tenant_role_template_id } = (request?.params ?? {}) as { tenant_role_template_id?: string | number }
      if (tenant_role_template_id === undefined || tenant_role_template_id === '') throw httpError(400, 'tenant_role_template_id is required')
      const row = await model.findByPk(tenant_role_template_id)
      if (!row) {
        throw httpError(404, 'catalog_tenant_role_template not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<TenantRoleTemplateResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

      public async deleteTenantRoleTemplate(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_tenant_role_template.schema(schema!);
      const { tenant_role_template_id } = (request?.params ?? {}) as { tenant_role_template_id?: string | number }
      if (tenant_role_template_id === undefined || tenant_role_template_id === '') throw httpError(400, 'tenant_role_template_id is required')
      const deletedCount = await model.destroy({ where: { tenantRoleTemplateId: tenant_role_template_id } })
      if (deletedCount === 0) throw httpError(404, 'catalog_tenant_role_template not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
