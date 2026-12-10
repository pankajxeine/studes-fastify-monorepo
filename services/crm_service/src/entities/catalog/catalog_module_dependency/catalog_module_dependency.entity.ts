import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CatalogModuleDependencyAttributes = {
  recordCode?: string
  moduleDependencyId: string | null
  applicationId: string
  moduleId: string
  requiresModuleId: string
  createdAt?: Date
}

export type CatalogModuleDependencyCreationAttributes = Optional<CatalogModuleDependencyAttributes, "recordCode" | "createdAt">

export class CatalogModuleDependencyEntity
  extends Model<CatalogModuleDependencyAttributes, CatalogModuleDependencyCreationAttributes>
  implements CatalogModuleDependencyAttributes
{
  declare recordCode: string
  declare moduleDependencyId: string | null
  declare applicationId: string
  declare moduleId: string
  declare requiresModuleId: string
  declare createdAt: Date
}

export function initCatalogModuleDependencyEntity(sequelize: Sequelize): typeof CatalogModuleDependencyEntity {
  CatalogModuleDependencyEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('catalog_module_dependency')"),
      },
      moduleDependencyId: {
        type: DataTypes.UUID,
        field: 'module_dependency_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      applicationId: {
        type: DataTypes.UUID,
        field: 'application_id',
        allowNull: false,
      },
      moduleId: {
        type: DataTypes.UUID,
        field: 'module_id',
        allowNull: false,
        references: { model: 'catalog_module', key: 'module_id' },
        onDelete: 'CASCADE',
      },
      requiresModuleId: {
        type: DataTypes.UUID,
        field: 'requires_module_id',
        allowNull: false,
        references: { model: 'catalog_module', key: 'module_id' },
        onDelete: 'RESTRICT',
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      }
    },
    {
      sequelize,
      tableName: 'catalog_module_dependency',
      timestamps: false,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['module_id', 'requires_module_id'] }
      ]
    }
  )
  return CatalogModuleDependencyEntity
}
