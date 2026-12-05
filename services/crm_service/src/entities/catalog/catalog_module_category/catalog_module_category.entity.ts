import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CatalogModuleCategoryAttributes = {
  recordCode?: string
  categoryId: string | null
  applicationId: string
  categoryCode: string
  name: string
  description?: string | null
  icon?: string | null
  parentCategoryId?: string | null
  sortOrder?: number
  isActive?: boolean
  createdAt?: Date
  createdBy?: string | null
  updatedAt?: Date
  updatedBy?: string | null
}

export type CatalogModuleCategoryCreationAttributes = Optional<CatalogModuleCategoryAttributes, "recordCode" | "description" | "icon" | "parentCategoryId" | "sortOrder" | "isActive" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy">

export class CatalogModuleCategoryEntity
  extends Model<CatalogModuleCategoryAttributes, CatalogModuleCategoryCreationAttributes>
  implements CatalogModuleCategoryAttributes
{
  declare recordCode: string
  declare categoryId: string | null
  declare applicationId: string
  declare categoryCode: string
  declare name: string
  declare description: string | null
  declare icon: string | null
  declare parentCategoryId: string | null
  declare sortOrder: number
  declare isActive: boolean
  declare createdAt: Date
  declare createdBy: string | null
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initCatalogModuleCategoryEntity(sequelize: Sequelize): typeof CatalogModuleCategoryEntity {
  CatalogModuleCategoryEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('catalog_module_category')"),
      },
      categoryId: {
        type: DataTypes.UUID,
        field: 'category_id',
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
      categoryCode: {
        type: DataTypes.TEXT,
        field: 'category_code',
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
      parentCategoryId: {
        type: DataTypes.UUID,
        field: 'parent_category_id',
        allowNull: true,
        references: { model: 'catalog_module_category', key: 'category_id' },
      },
      sortOrder: {
        type: DataTypes.SMALLINT,
        field: 'sort_order',
        allowNull: false,
        defaultValue: 0,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        field: 'is_active',
        allowNull: false,
        defaultValue: true,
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
      tableName: 'catalog_module_category',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['application_id', 'category_code'] },
      { unique: true, fields: ['category_id', 'application_id'] }
      ]
    }
  )
  return CatalogModuleCategoryEntity
}
