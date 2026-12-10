import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initCatalogApplicationEntity } from './catalog_application/catalog_application.entity'
import { initCatalogModuleCategoryEntity } from './catalog_module_category/catalog_module_category.entity'
import { initCatalogModuleEntity } from './catalog_module/catalog_module.entity'
import { initCatalogModuleNavigationEntity } from './catalog_module_navigation/catalog_module_navigation.entity'
import { initCatalogNavigationSurfaceEntity } from './catalog_navigation_surface/catalog_navigation_surface.entity'
import { initCatalogModuleDependencyEntity } from './catalog_module_dependency/catalog_module_dependency.entity'
import { initCatalogFeatureEntity } from './catalog_feature/catalog_feature.entity'
import { initCatalogTenantRoleTemplateEntity } from './catalog_tenant_role_template/catalog_tenant_role_template.entity'
import { initMetaModuleEntity } from './meta_module/meta_module.entity'
import { initMetaModuleVersionEntity } from './meta_module_version/meta_module_version.entity'
import { initMetaLovEntity } from './meta_lov/meta_lov.entity'

export type GeneratedModels = {
  catalog_application: ReturnType<typeof initCatalogApplicationEntity>;
  catalog_module_category: ReturnType<typeof initCatalogModuleCategoryEntity>;
  catalog_module: ReturnType<typeof initCatalogModuleEntity>;
  catalog_module_navigation: ReturnType<typeof initCatalogModuleNavigationEntity>;
  catalog_navigation_surface: ReturnType<typeof initCatalogNavigationSurfaceEntity>;
  catalog_module_dependency: ReturnType<typeof initCatalogModuleDependencyEntity>;
  catalog_feature: ReturnType<typeof initCatalogFeatureEntity>;
  catalog_tenant_role_template: ReturnType<typeof initCatalogTenantRoleTemplateEntity>;
  meta_module: ReturnType<typeof initMetaModuleEntity>;
  meta_module_version: ReturnType<typeof initMetaModuleVersionEntity>;
  meta_lov: ReturnType<typeof initMetaLovEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
    catalog_application: initCatalogApplicationEntity(sequelize),
    catalog_module_category: initCatalogModuleCategoryEntity(sequelize),
    catalog_module: initCatalogModuleEntity(sequelize),
    catalog_module_navigation: initCatalogModuleNavigationEntity(sequelize),
    catalog_navigation_surface: initCatalogNavigationSurfaceEntity(sequelize),
    catalog_module_dependency: initCatalogModuleDependencyEntity(sequelize),
    catalog_feature: initCatalogFeatureEntity(sequelize),
    catalog_tenant_role_template: initCatalogTenantRoleTemplateEntity(sequelize),
    meta_module: initMetaModuleEntity(sequelize),
    meta_module_version: initMetaModuleVersionEntity(sequelize),
    meta_lov: initMetaLovEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_industry']
    if (target) {
      models.catalog_application.belongsTo(target, { as: 'industry', foreignKey: 'industryCode', targetKey: 'industryCode' })
      target.hasMany(models.catalog_application, { as: 'catalogApplicationByIndustryCode', foreignKey: 'industryCode', sourceKey: 'industryCode' })
    }
  }
  models.catalog_module_category.belongsTo(models.catalog_application, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
  models.catalog_application.hasMany(models.catalog_module_category, { as: 'catalogModuleCategory', foreignKey: 'applicationId', sourceKey: 'applicationId' })
  models.catalog_module_category.belongsTo(models.catalog_module_category, { as: 'parentCategory', foreignKey: 'parentCategoryId', targetKey: 'categoryId' })
  models.catalog_module_category.hasMany(models.catalog_module_category, { as: 'catalogModuleCategory', foreignKey: 'parentCategoryId', sourceKey: 'categoryId' })
  models.catalog_module.belongsTo(models.catalog_application, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
  models.catalog_application.hasMany(models.catalog_module, { as: 'catalogModule', foreignKey: 'applicationId', sourceKey: 'applicationId' })
  models.catalog_module.belongsTo(models.catalog_module_category, { as: 'category', foreignKey: 'categoryId', targetKey: 'categoryId' })
  models.catalog_module_category.hasMany(models.catalog_module, { as: 'catalogModule', foreignKey: 'categoryId', sourceKey: 'categoryId' })
  models.catalog_module.belongsTo(models.meta_module, { as: 'metadataModule', foreignKey: 'metadataModuleId', targetKey: 'moduleId', onDelete: 'RESTRICT' })
  models.meta_module.hasMany(models.catalog_module, { as: 'catalogModule', foreignKey: 'metadataModuleId', sourceKey: 'moduleId', onDelete: 'RESTRICT' })
  models.catalog_module_navigation.belongsTo(models.catalog_module, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId' })
  models.catalog_module.hasOne(models.catalog_module_navigation, { as: 'catalogModuleNavigation', foreignKey: 'moduleId', sourceKey: 'moduleId' })
  models.catalog_module_navigation.belongsTo(models.catalog_module_navigation, { as: 'parentNavigation', foreignKey: 'parentNavigationId', targetKey: 'navigationId' })
  models.catalog_module_navigation.hasMany(models.catalog_module_navigation, { as: 'catalogModuleNavigation', foreignKey: 'parentNavigationId', sourceKey: 'navigationId' })
  models.catalog_navigation_surface.belongsTo(models.catalog_module_navigation, { as: 'navigation', foreignKey: 'navigationId', targetKey: 'navigationId', onDelete: 'CASCADE' })
  models.catalog_module_navigation.hasMany(models.catalog_navigation_surface, { as: 'catalogNavigationSurface', foreignKey: 'navigationId', sourceKey: 'navigationId', onDelete: 'CASCADE' })
  models.catalog_module_dependency.belongsTo(models.catalog_module, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId', onDelete: 'CASCADE' })
  models.catalog_module.hasMany(models.catalog_module_dependency, { as: 'catalogModuleDependency', foreignKey: 'moduleId', sourceKey: 'moduleId', onDelete: 'CASCADE' })
  models.catalog_module_dependency.belongsTo(models.catalog_module, { as: 'requiresModule', foreignKey: 'requiresModuleId', targetKey: 'moduleId', onDelete: 'RESTRICT' })
  models.catalog_module.hasMany(models.catalog_module_dependency, { as: 'catalogModuleDependencyByRequiresModuleId', foreignKey: 'requiresModuleId', sourceKey: 'moduleId', onDelete: 'RESTRICT' })
  models.catalog_feature.belongsTo(models.catalog_module, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId', onDelete: 'RESTRICT' })
  models.catalog_module.hasMany(models.catalog_feature, { as: 'catalogFeature', foreignKey: 'moduleId', sourceKey: 'moduleId', onDelete: 'RESTRICT' })
  models.catalog_tenant_role_template.belongsTo(models.catalog_application, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId', onDelete: 'CASCADE' })
  models.catalog_application.hasMany(models.catalog_tenant_role_template, { as: 'catalogTenantRoleTemplate', foreignKey: 'applicationId', sourceKey: 'applicationId', onDelete: 'CASCADE' })
  models.meta_module_version.belongsTo(models.meta_module, { as: 'module', foreignKey: 'moduleId', targetKey: 'moduleId', onDelete: 'RESTRICT' })
  models.meta_module.hasMany(models.meta_module_version, { as: 'metaModuleVersion', foreignKey: 'moduleId', sourceKey: 'moduleId', onDelete: 'RESTRICT' })
  models.meta_lov.belongsTo(models.meta_lov, { as: 'parent', foreignKey: 'parentId', targetKey: 'lovId', onDelete: 'RESTRICT' })
  models.meta_lov.hasMany(models.meta_lov, { as: 'metaLov', foreignKey: 'parentId', sourceKey: 'lovId', onDelete: 'RESTRICT' })
}
