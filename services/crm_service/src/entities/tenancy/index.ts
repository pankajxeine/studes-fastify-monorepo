import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initTenancyTenantEntity } from './tenancy_tenant/tenancy_tenant.entity'
import { initTenancyTenantApplicationEntity } from './tenancy_tenant_application/tenancy_tenant_application.entity'
import { initTenancyTenantDomainEntity } from './tenancy_tenant_domain/tenancy_tenant_domain.entity'
import { initTenancyTenantContactEntity } from './tenancy_tenant_contact/tenancy_tenant_contact.entity'
import { initTenancyTenantConfigEntity } from './tenancy_tenant_config/tenancy_tenant_config.entity'
import { initTenancyApiClientEntity } from './tenancy_api_client/tenancy_api_client.entity'
import { initTenancyLifecycleEventEntity } from './tenancy_lifecycle_event/tenancy_lifecycle_event.entity'

export type GeneratedModels = {
  tenancy_tenant: ReturnType<typeof initTenancyTenantEntity>;
  tenancy_tenant_application: ReturnType<typeof initTenancyTenantApplicationEntity>;
  tenancy_tenant_domain: ReturnType<typeof initTenancyTenantDomainEntity>;
  tenancy_tenant_contact: ReturnType<typeof initTenancyTenantContactEntity>;
  tenancy_tenant_config: ReturnType<typeof initTenancyTenantConfigEntity>;
  tenancy_api_client: ReturnType<typeof initTenancyApiClientEntity>;
  tenancy_lifecycle_event: ReturnType<typeof initTenancyLifecycleEventEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      tenancy_tenant: initTenancyTenantEntity(sequelize),
      tenancy_tenant_application: initTenancyTenantApplicationEntity(sequelize),
      tenancy_tenant_domain: initTenancyTenantDomainEntity(sequelize),
      tenancy_tenant_contact: initTenancyTenantContactEntity(sequelize),
      tenancy_tenant_config: initTenancyTenantConfigEntity(sequelize),
      tenancy_api_client: initTenancyApiClientEntity(sequelize),
      tenancy_lifecycle_event: initTenancyLifecycleEventEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_account']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'customerAccount', foreignKey: 'customerAccountId', targetKey: 'accountId' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantByCustomerAccountId', foreignKey: 'customerAccountId', sourceKey: 'accountId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_region']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'region', foreignKey: 'regionCode', targetKey: 'regionCode' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantByRegionCode', foreignKey: 'regionCode', sourceKey: 'regionCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'dataResidencyPlatformCountry', foreignKey: 'dataResidency', targetKey: 'countryCode' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantByDataResidency', foreignKey: 'dataResidency', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'defaultCurrency', foreignKey: 'defaultCurrencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantByDefaultCurrencyCode', foreignKey: 'defaultCurrencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'owningBranch', foreignKey: 'owningBranchId', targetKey: 'branchId' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantByOwningBranchId', foreignKey: 'owningBranchId', sourceKey: 'branchId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.tenancy_tenant.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.tenancy_tenant, { as: 'tenancyTenantBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  models.tenancy_tenant.belongsTo(models.tenancy_tenant, { as: 'parentTenant', foreignKey: 'parentTenantId', targetKey: 'tenantId' })
  models.tenancy_tenant.hasMany(models.tenancy_tenant, { as: 'tenancyTenant', foreignKey: 'parentTenantId', sourceKey: 'tenantId' })
  models.tenancy_tenant_application.belongsTo(models.tenancy_tenant, { as: 'tenant', foreignKey: 'tenantId', targetKey: 'tenantId' })
  models.tenancy_tenant.hasMany(models.tenancy_tenant_application, { as: 'tenancyTenantApplication', foreignKey: 'tenantId', sourceKey: 'tenantId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.tenancy_tenant_application.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.tenancy_tenant_application, { as: 'tenancyTenantApplicationByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_environment']
    if (target) {
      models.tenancy_tenant_application.belongsTo(target, { as: 'environment', foreignKey: 'environmentId', targetKey: 'environmentId' })
      target.hasMany(models.tenancy_tenant_application, { as: 'tenancyTenantApplicationByEnvironmentId', foreignKey: 'environmentId', sourceKey: 'environmentId' })
    }
  }
  models.tenancy_tenant_domain.belongsTo(models.tenancy_tenant_application, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
  models.tenancy_tenant_application.hasMany(models.tenancy_tenant_domain, { as: 'tenancyTenantDomain', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
  models.tenancy_tenant_contact.belongsTo(models.tenancy_tenant, { as: 'tenant', foreignKey: 'tenantId', targetKey: 'tenantId', onDelete: 'CASCADE' })
  models.tenancy_tenant.hasMany(models.tenancy_tenant_contact, { as: 'tenancyTenantContact', foreignKey: 'tenantId', sourceKey: 'tenantId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_contact']
    if (target) {
      models.tenancy_tenant_contact.belongsTo(target, { as: 'contact', foreignKey: 'contactId', targetKey: 'contactId' })
      target.hasMany(models.tenancy_tenant_contact, { as: 'tenancyTenantContactByContactId', foreignKey: 'contactId', sourceKey: 'contactId' })
    }
  }
  models.tenancy_tenant_config.belongsTo(models.tenancy_tenant_application, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
  models.tenancy_tenant_application.hasMany(models.tenancy_tenant_config, { as: 'tenancyTenantConfig', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_config_definition']
    if (target) {
      models.tenancy_tenant_config.belongsTo(target, { as: 'configKeyPlatformConfigDefinition', foreignKey: 'configKey', targetKey: 'configKey' })
      target.hasMany(models.tenancy_tenant_config, { as: 'tenancyTenantConfigByConfigKey', foreignKey: 'configKey', sourceKey: 'configKey' })
    }
  }
  models.tenancy_api_client.belongsTo(models.tenancy_tenant_application, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.tenancy_tenant_application.hasMany(models.tenancy_api_client, { as: 'tenancyApiClient', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.tenancy_api_client.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.tenancy_api_client, { as: 'tenancyApiClientByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  models.tenancy_lifecycle_event.belongsTo(models.tenancy_tenant, { as: 'tenant', foreignKey: 'tenantId', targetKey: 'tenantId' })
  models.tenancy_tenant.hasMany(models.tenancy_lifecycle_event, { as: 'tenancyLifecycleEvent', foreignKey: 'tenantId', sourceKey: 'tenantId' })
  models.tenancy_lifecycle_event.belongsTo(models.tenancy_tenant_application, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.tenancy_tenant_application.hasMany(models.tenancy_lifecycle_event, { as: 'tenancyLifecycleEvent', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
}
