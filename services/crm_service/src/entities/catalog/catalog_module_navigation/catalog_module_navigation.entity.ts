import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CatalogModuleNavigationAttributes = {
  recordCode?: string
  navigationId: string | null
  applicationId: string
  moduleId: string
  navigationCode: string
  name: string
  label: string
  localizationKey?: string | null
  path?: string | null
  pageType?: string
  icon?: string | null
  sectionCode?: string | null
  parentNavigationId?: string | null
  sortOrder?: number
  isEnabled?: boolean
  requiresAuth?: boolean
  createdAt?: Date
  createdBy?: string | null
  updatedAt?: Date
  updatedBy?: string | null
}

export type CatalogModuleNavigationCreationAttributes = Optional<CatalogModuleNavigationAttributes, "recordCode" | "localizationKey" | "path" | "pageType" | "icon" | "sectionCode" | "parentNavigationId" | "sortOrder" | "isEnabled" | "requiresAuth" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy">

export class CatalogModuleNavigationEntity
  extends Model<CatalogModuleNavigationAttributes, CatalogModuleNavigationCreationAttributes>
  implements CatalogModuleNavigationAttributes
{
  declare recordCode: string
  declare navigationId: string | null
  declare applicationId: string
  declare moduleId: string
  declare navigationCode: string
  declare name: string
  declare label: string
  declare localizationKey: string | null
  declare path: string | null
  declare pageType: string
  declare icon: string | null
  declare sectionCode: string | null
  declare parentNavigationId: string | null
  declare sortOrder: number
  declare isEnabled: boolean
  declare requiresAuth: boolean
  declare createdAt: Date
  declare createdBy: string | null
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initCatalogModuleNavigationEntity(sequelize: Sequelize): typeof CatalogModuleNavigationEntity {
  CatalogModuleNavigationEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('catalog_module_navigation')"),
      },
      navigationId: {
        type: DataTypes.UUID,
        field: 'navigation_id',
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
      },
      navigationCode: {
        type: DataTypes.TEXT,
        field: 'navigation_code',
        allowNull: false,
      },
      name: {
        type: DataTypes.TEXT,
        field: 'name',
        allowNull: false,
      },
      label: {
        type: DataTypes.TEXT,
        field: 'label',
        allowNull: false,
      },
      localizationKey: {
        type: DataTypes.TEXT,
        field: 'localization_key',
        allowNull: true,
      },
      path: {
        type: DataTypes.TEXT,
        field: 'path',
        allowNull: true,
      },
      pageType: {
        type: DataTypes.STRING(30),
        field: 'page_type',
        allowNull: false,
        defaultValue: "dynamic",
      },
      icon: {
        type: DataTypes.STRING(100),
        field: 'icon',
        allowNull: true,
      },
      sectionCode: {
        type: DataTypes.TEXT,
        field: 'section_code',
        allowNull: true,
      },
      parentNavigationId: {
        type: DataTypes.UUID,
        field: 'parent_navigation_id',
        allowNull: true,
        references: { model: 'catalog_module_navigation', key: 'navigation_id' },
      },
      sortOrder: {
        type: DataTypes.SMALLINT,
        field: 'sort_order',
        allowNull: false,
        defaultValue: 0,
      },
      isEnabled: {
        type: DataTypes.BOOLEAN,
        field: 'is_enabled',
        allowNull: false,
        defaultValue: true,
      },
      requiresAuth: {
        type: DataTypes.BOOLEAN,
        field: 'requires_auth',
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
      tableName: 'catalog_module_navigation',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['module_id', 'navigation_code'] },
      { unique: true, fields: ['application_id', 'name'] },
      { unique: true, fields: ['application_id', 'path'] },
      { unique: true, fields: ['navigation_id', 'module_id'] }
      ]
    }
  )
  return CatalogModuleNavigationEntity
}
