import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initEntitlementEntitlementOverrideEntity } from './entitlement_entitlement_override/entitlement_entitlement_override.entity'
import { initEntitlementEntitlementGrantEntity } from './entitlement_entitlement_grant/entitlement_entitlement_grant.entity'
import { initEntitlementEntitlementSnapshotEntity } from './entitlement_entitlement_snapshot/entitlement_entitlement_snapshot.entity'

export type GeneratedModels = {
  entitlement_entitlement_override: ReturnType<typeof initEntitlementEntitlementOverrideEntity>;
  entitlement_entitlement_grant: ReturnType<typeof initEntitlementEntitlementGrantEntity>;
  entitlement_entitlement_snapshot: ReturnType<typeof initEntitlementEntitlementSnapshotEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      entitlement_entitlement_override: initEntitlementEntitlementOverrideEntity(sequelize),
      entitlement_entitlement_grant: initEntitlementEntitlementGrantEntity(sequelize),
      entitlement_entitlement_snapshot: initEntitlementEntitlementSnapshotEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.entitlement_entitlement_override.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.entitlement_entitlement_override, { as: 'entitlementEntitlementOverrideByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_module']
    if (target) {
      models.entitlement_entitlement_override.belongsTo(target, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId' })
      target.hasMany(models.entitlement_entitlement_override, { as: 'entitlementEntitlementOverrideByModuleId', foreignKey: 'moduleId', sourceKey: 'moduleId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.entitlement_entitlement_override.belongsTo(target, { as: 'requestedByUser', foreignKey: 'requestedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.entitlement_entitlement_override, { as: 'entitlementEntitlementOverrideByRequestedByUserId', foreignKey: 'requestedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.entitlement_entitlement_override.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.entitlement_entitlement_override, { as: 'entitlementEntitlementOverrideByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_feature']
    if (target) {
      models.entitlement_entitlement_override.belongsTo(target, { as: 'moduleCatalogFeature', foreignKey: 'moduleId', targetKey: 'moduleId' })
      target.hasMany(models.entitlement_entitlement_override, { as: 'entitlementEntitlementOverrideByModuleId', foreignKey: 'moduleId', sourceKey: 'moduleId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.entitlement_entitlement_grant.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
      target.hasMany(models.entitlement_entitlement_grant, { as: 'entitlementEntitlementGrantByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_module']
    if (target) {
      models.entitlement_entitlement_grant.belongsTo(target, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId' })
      target.hasMany(models.entitlement_entitlement_grant, { as: 'entitlementEntitlementGrantByModuleId', foreignKey: 'moduleId', sourceKey: 'moduleId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_feature']
    if (target) {
      models.entitlement_entitlement_grant.belongsTo(target, { as: 'feature', foreignKey: 'featureId', targetKey: 'featureId' })
      target.hasMany(models.entitlement_entitlement_grant, { as: 'entitlementEntitlementGrantByFeatureId', foreignKey: 'featureId', sourceKey: 'featureId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.entitlement_entitlement_snapshot.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
      target.hasMany(models.entitlement_entitlement_snapshot, { as: 'entitlementEntitlementSnapshotByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
    }
  }
}
