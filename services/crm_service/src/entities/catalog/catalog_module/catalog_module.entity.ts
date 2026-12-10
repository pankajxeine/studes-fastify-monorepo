import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CatalogModuleAttributes = {
  recordCode?: string
  moduleId: string | null
  applicationId: string
  categoryId?: string | null
  metadataModuleId?: string | null
  moduleCode: string
  name: string
  description?: string | null
  icon?: string | null
  isCore?: boolean
  isActive?: boolean
  sortOrder?: number
  createdAt?: Date
  createdBy?: string | null
  updatedAt?: Date
  updatedBy?: string | null
}

export type CatalogModuleCreationAttributes = Optional<CatalogModuleAttributes, "recordCode" | "categoryId" | "metadataModuleId" | "description" | "icon" | "isCore" | "isActive" | "sortOrder" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy">

export class CatalogModuleEntity
  extends Model<CatalogModuleAttributes, CatalogModuleCreationAttributes>
  implements CatalogModuleAttributes
{
  declare recordCode: string
  declare moduleId: string | null
  declare applicationId: string
  declare categoryId: string | null
  declare metadataModuleId: string | null
  declare moduleCode: string
  declare name: string
  declare description: string | null
  declare icon: string | null
  declare isCore: boolean
  declare isActive: boolean
  declare sortOrder: number
  declare createdAt: Date
  declare createdBy: string | null
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initCatalogModuleEntity(sequelize: Sequelize): typeof CatalogModuleEntity {
  CatalogModuleEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('catalog_module')"),
      },
      moduleId: {
        type: DataTypes.UUID,
        field: 'module_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      applicationId: {
        type: DataTypes.UUID,
        field: 'application_id',
        allowNull: false,
        references: { model: 'catalog_application', key: 'application_id' },
      },
      categoryId: {
        type: DataTypes.UUID,
        field: 'category_id',
        allowNull: true,
        references: { model: 'catalog_module_category', key: 'category_id' },
      },
      metadataModuleId: {
        type: DataTypes.UUID,
        field: 'metadata_module_id',
        allowNull: true,
        references: { model: 'meta_module', key: 'module_id' },
        onDelete: 'RESTRICT',
      },
      moduleCode: {
        type: DataTypes.TEXT,
        field: 'module_code',
        allowNull: false,
      },
      name: {
        type: DataTypes.TEXT,
        field: 'name',
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        field: 'description',
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(100),
        field: 'icon',
        allowNull: true,
      },
      isCore: {
        type: DataTypes.BOOLEAN,
        field: 'is_core',
        allowNull: false,
        defaultValue: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        field: 'is_active',
        allowNull: false,
        defaultValue: true,
      },
      sortOrder: {
        type: DataTypes.SMALLINT,
        field: 'sort_order',
        allowNull: false,
        defaultValue: 0,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      createdBy: {
        type: DataTypes.UUID,
        field: 'created_by',
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updatedBy: {
        type: DataTypes.UUID,
        field: 'updated_by',
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'catalog_module',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['application_id', 'module_code'] },
      { unique: true, fields: ['module_id', 'application_id'] }
      ]
    }
  )
  return CatalogModuleEntity
}
