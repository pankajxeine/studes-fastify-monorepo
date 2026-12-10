import type { ModuleRequest } from './types/ModuleRequest'
import type { ModuleUpdateRequest } from './types/ModuleUpdateRequest'
import type { ModuleResponse } from './types/ModuleResponse'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ModuleController } from './ModuleController'
import type { ListItem, PaginatedResponse } from '../../../types/PaginatedResponse'

import { verifyDbSchema, verifyDbModel, getIncludesFromQuery } from '../../../core/helper/db_utils'
import { toApiAttributes } from '../../../core/helper/api_helper';

import { toModelAttributes } from '../../../core/helper/api_helper';

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode })
}

export class ModuleService implements ModuleController {

  public async listModule(
    app: FastifyInstance,
    request?: FastifyRequest
  ): Promise<PaginatedResponse<ListItem<ModuleResponse[]>>> {
    try {
      // Tenant schema from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema);

      // Bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);

      const model = models.catalog_module.schema(schema!);

      // Read UI query parameters
      const query = (request?.query ?? {}) as Record<string, unknown>;

      // Parse pagination
      const parsePositiveInteger = (
        value: unknown,
        fallback: number
      ): number => {
        const parsed = Number(value);

        return Number.isInteger(parsed) && parsed > 0
          ? parsed
          : fallback;
      };

      const page = parsePositiveInteger(query.page, 1);
      const limit = Math.min(
        parsePositiveInteger(query.limit, 20),
        100
      );

      const fieldSelection = getIncludesFromQuery(
        model,
        schema!,
        query,
        [
          {
            association: "application",
            attributes: ["record_code", "application_id"],
          },
          {
            association: "category",
            attributes: ["record_code", "category_id"],
          },
        ]
      );

      // Fetch modules dynamically
      const { count, rows } = await model.findAndCountAll({
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
        distinct: fieldSelection.include.length > 0,
        limit,
        offset: (page - 1) * limit,
        order: [['sort_order', 'ASC']],
      });

      return {
        data: rows.map((row) =>
          toApiAttributes<ListItem<ModuleResponse[]>>(
            row.get({ plain: true }) as Record<string, unknown>
          )
        ),
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      };

    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }


  public async createModule(app: FastifyInstance, input: ModuleRequest, request?: FastifyRequest): Promise<ModuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module.schema(schema!);
      const row = await model.create(toModelAttributes(input) as any)
      return toApiAttributes<ModuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }


  public async getModuleById(
    app: FastifyInstance,
    request?: FastifyRequest
  ): Promise<ModuleResponse> {
    try {
      // Tenant schema from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema);

      // Bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);

      const model = models.catalog_module.schema(schema!);

      // Validate module ID
      const { module_id } = (request?.params ?? {}) as {
        module_id?: string | number;
      };

      if (module_id === undefined || module_id === '') {
        throw httpError(400, 'module_id is required');
      }

      // Read UI query parameters
      const query = (request?.query ?? {}) as Record<string, unknown>;

      // Default nested association fields
      // const defaultAssociationFields: Record<string, string> = {
      //   'fields[catalogModuleNavigation]': [
      //     'navigation_id',
      //     'application_id',
      //     'module_id',
      //     'navigation_code',
      //     'label',
      //     'localization_key',
      //     'path',
      //     'page_type',
      //     'icon',
      //     'section_code',
      //     'sort_order',
      //     'is_enabled',
      //     'requires_auth',
      //   ].join(','),

      //   'fields[catalogModuleNavigation.catalogNavigationSurface]': [
      //     'surface_code',
      //     'sort_order',
      //     'is_visible',
      //   ].join(','),
      // };

      // Preserve explicitly requested fields; otherwise use defaults
      const effectiveQuery = {
        // ...defaultAssociationFields,
        ...query,
      };

      // Resolve direct and nested associations
      const fieldSelection = getIncludesFromQuery(
        model,
        schema!,
        effectiveQuery,
        [
          {
            association: 'application',
            attributes: [
              'record_code',
              'application_id',
            ],
          },
          {
            association: 'category',
            attributes: [
              'record_code',
              'category_id',
            ],
          },
        ]
      );

      // Fetch module with navigation and all surfaces
      const row = await model.findByPk(module_id, {
        attributes: fieldSelection.attributes,
        include: fieldSelection.include,
      });

      if (!row) {
        throw httpError(404, 'catalog_module not found');
      }

      return toApiAttributes<ModuleResponse>(
        row.get({ plain: true }) as Record<string, unknown>
      );
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async updateModule(app: FastifyInstance, input: ModuleUpdateRequest, request?: FastifyRequest): Promise<ModuleResponse> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module.schema(schema!);
      const { module_id } = (request?.params ?? {}) as { module_id?: string | number }
      if (module_id === undefined || module_id === '') throw httpError(400, 'module_id is required')
      const row = await model.findByPk(module_id)
      if (!row) {
        throw httpError(404, 'catalog_module not found')
      }
      await row.update(toModelAttributes(input) as any)
      return toApiAttributes<ModuleResponse>(row.get({ plain: true }) as Record<string, unknown>)
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async deleteModule(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // tenant schema comes from request context
      const schema = request?.dbSchema;
      verifyDbSchema(schema)
      // bind model to tenant schema
      const models = app.models;
      verifyDbModel(models);
      const model = models.catalog_module.schema(schema!);
      const { module_id } = (request?.params ?? {}) as { module_id?: string | number }
      if (module_id === undefined || module_id === '') throw httpError(400, 'module_id is required')
      const deletedCount = await model.destroy({ where: { moduleId: module_id } })
      if (deletedCount === 0) throw httpError(404, 'catalog_module not found')
      return
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
