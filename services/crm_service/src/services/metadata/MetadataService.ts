import type { MetadataBootstrapResponse } from './types/MetadataBootstrapResponse'
import type { ModuleSummary } from './types/ModuleSummary'
import type { ModuleSchema } from './types/ModuleSchema'
import type { DatabaseInfo } from './types/DatabaseInfo'
import type { ApiConfiguration } from './types/ApiConfiguration'
import type { GridDefinition } from './types/GridDefinition'
import type { Form } from './types/Form'
import type { FormSection } from './types/FormSection'
import type { Field } from './types/Field'
import type { RequiredRule } from './types/RequiredRule'
import type { VisibilityRule } from './types/VisibilityRule'
import type { Lookup } from './types/Lookup'
import type { Workflow } from './types/Workflow'
import type { Lov } from './types/Lov'
import type { LookupItem } from './types/LookupItem'
import type { ModuleListResponse } from './types/ModuleListResponse'
import type { ModuleVersionListResponse } from './types/ModuleVersionListResponse'
import type { LovListResponse } from './types/LovListResponse'
import type { MetadataVersionResponse } from './types/MetadataVersionResponse'
import type { ImportTableRequest } from './types/ImportTableRequest'
import type { Error } from './types/Error'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { MetadataController } from './MetadataController'
import type { ListItem, PaginatedResponse } from '../../types/PaginatedResponse'


export class MetadataService implements MetadataController {
  public async getMetadataBootstrap(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetadataBootstrapResponse>>> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getMetadataVersion(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<MetadataVersionResponse>>> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async listModules(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<ModuleListResponse>>> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async createModule(app: FastifyInstance, input: ModuleSchema, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + input
      void input;
      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getModuleSchema(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleSchema> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async updateModuleSchema(app: FastifyInstance, input: ModuleSchema, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + input
      void input;
      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async deleteModule(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async publishModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async listModuleVersions(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleVersionListResponse> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getModuleVersion(app: FastifyInstance, request?: FastifyRequest): Promise<ModuleSchema> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async importTable(app: FastifyInstance, input: ImportTableRequest, request?: FastifyRequest): Promise<ModuleSchema> {
    try {
      // TODO: implement logic using app + input
      void input;
      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async listLovs(app: FastifyInstance, request?: FastifyRequest): Promise<PaginatedResponse<ListItem<LovListResponse>>> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async createLov(app: FastifyInstance, input: Lov, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + input
      void input;
      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async getLov(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async updateLov(app: FastifyInstance, input: Lov, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + input
      void input;
      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

  public async deleteLov(app: FastifyInstance, request?: FastifyRequest): Promise<void> {
    try {
      // TODO: implement logic using app + request

      void request;
      throw new Error('Not implemented');
    } catch (err) {
      app.log.error(err);
      throw err;
    }
  }

}
