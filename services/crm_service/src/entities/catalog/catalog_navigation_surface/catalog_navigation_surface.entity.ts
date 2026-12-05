import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CatalogNavigationSurfaceAttributes = {
  recordCode?: string
  navigationSurfaceId: string | null
  navigationId: string
  surfaceCode: string
  sortOrder?: number
  isVisible?: boolean
  createdAt?: Date
  createdBy?: string | null
  updatedAt?: Date
  updatedBy?: string | null
}

export type CatalogNavigationSurfaceCreationAttributes = Optional<CatalogNavigationSurfaceAttributes, "recordCode" | "sortOrder" | "isVisible" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy">

export class CatalogNavigationSurfaceEntity
  extends Model<CatalogNavigationSurfaceAttributes, CatalogNavigationSurfaceCreationAttributes>
  implements CatalogNavigationSurfaceAttributes
{
  declare recordCode: string
  declare navigationSurfaceId: string | null
  declare navigationId: string
  declare surfaceCode: string
  declare sortOrder: number
  declare isVisible: boolean
  declare createdAt: Date
  declare createdBy: string | null
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initCatalogNavigationSurfaceEntity(sequelize: Sequelize): typeof CatalogNavigationSurfaceEntity {
  CatalogNavigationSurfaceEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('catalog_navigation_surface')"),
      },
      navigationSurfaceId: {
        type: DataTypes.UUID,
        field: 'navigation_surface_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      navigationId: {
        type: DataTypes.UUID,
        field: 'navigation_id',
        allowNull: false,
        references: { model: 'catalog_module_navigation', key: 'navigation_id' },
        onDelete: 'CASCADE',
      },
      surfaceCode: {
        type: DataTypes.TEXT,
        field: 'surface_code',
        allowNull: false,
      },
      sortOrder: {
        type: DataTypes.SMALLINT,
        field: 'sort_order',
        allowNull: false,
        defaultValue: 0,
      },
      isVisible: {
        type: DataTypes.BOOLEAN,
        field: 'is_visible',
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
      tableName: 'catalog_navigation_surface',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['navigation_id', 'surface_code'] }
      ]
    }
  )
  return CatalogNavigationSurfaceEntity
}
