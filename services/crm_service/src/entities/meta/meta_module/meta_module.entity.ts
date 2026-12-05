import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type MetaModuleAttributes = {
  moduleId: string | null
  moduleCode: string
  moduleName: string
  apiBasePath?: string | null
  icon?: string | null
  description?: string | null
  schemaName: string
  tableName: string
  currentVersion?: number
  isActive?: boolean
  createdAt?: Date
  updatedAt?: Date
}

export type MetaModuleCreationAttributes = Optional<MetaModuleAttributes, "apiBasePath" | "icon" | "description" | "currentVersion" | "isActive" | "createdAt" | "updatedAt">

export class MetaModuleEntity
  extends Model<MetaModuleAttributes, MetaModuleCreationAttributes>
  implements MetaModuleAttributes
{
  declare moduleId: string | null
  declare moduleCode: string
  declare moduleName: string
  declare apiBasePath: string | null
  declare icon: string | null
  declare description: string | null
  declare schemaName: string
  declare tableName: string
  declare currentVersion: number
  declare isActive: boolean
  declare createdAt: Date
  declare updatedAt: Date
}

export function initMetaModuleEntity(sequelize: Sequelize): typeof MetaModuleEntity {
  MetaModuleEntity.init(
    {
      moduleId: {
        type: DataTypes.UUID,
        field: 'module_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      moduleCode: {
        type: DataTypes.STRING(100),
        field: 'module_code',
        allowNull: false,
        unique: true,
      },
      moduleName: {
        type: DataTypes.STRING(200),
        field: 'module_name',
        allowNull: false,
      },
      apiBasePath: {
        type: DataTypes.STRING(255),
        field: 'api_base_path',
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(100),
        field: 'icon',
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        field: 'description',
        allowNull: true,
      },
      schemaName: {
        type: DataTypes.STRING(100),
        field: 'schema_name',
        allowNull: false,
      },
      tableName: {
        type: DataTypes.STRING(100),
        field: 'table_name',
        allowNull: false,
      },
      currentVersion: {
        type: DataTypes.INTEGER,
        field: 'current_version',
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
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      }
    },
    {
      sequelize,
      tableName: 'meta_module',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return MetaModuleEntity
}
