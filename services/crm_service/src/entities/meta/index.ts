import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initMetaModuleEntity } from './meta_module/meta_module.entity'
import { initMetaModuleVersionEntity } from './meta_module_version/meta_module_version.entity'
import { initMetaLovEntity } from './meta_lov/meta_lov.entity'

export type GeneratedModels = {
  meta_module: ReturnType<typeof initMetaModuleEntity>;
  meta_module_version: ReturnType<typeof initMetaModuleVersionEntity>;
  meta_lov: ReturnType<typeof initMetaLovEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      meta_module: initMetaModuleEntity(sequelize),
      meta_module_version: initMetaModuleVersionEntity(sequelize),
      meta_lov: initMetaLovEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  models.meta_module_version.belongsTo(models.meta_module, { as: 'metaModule', foreignKey: 'moduleId', targetKey: 'moduleId', onDelete: 'RESTRICT' })
  models.meta_module.hasMany(models.meta_module_version, { as: 'metaModuleVersion', foreignKey: 'moduleId', sourceKey: 'moduleId', onDelete: 'RESTRICT' })
  models.meta_lov.belongsTo(models.meta_lov, { as: 'metaLov', foreignKey: 'parentId', targetKey: 'lovId', onDelete: 'RESTRICT' })
  models.meta_lov.hasMany(models.meta_lov, { as: 'metaLovByParentId', foreignKey: 'parentId', sourceKey: 'lovId', onDelete: 'RESTRICT' })
}
