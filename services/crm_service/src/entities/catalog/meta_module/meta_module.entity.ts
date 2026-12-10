import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type MetaModuleAttributes = {
  moduleId: string | null
  schemaName: string
  tableName: string
  currentVersion?: number
  apiBasePath?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export type MetaModuleCreationAttributes = Optional<MetaModuleAttributes, "currentVersion" | "apiBasePath" | "createdAt" | "updatedAt">

export class MetaModuleEntity
  extends Model<MetaModuleAttributes, MetaModuleCreationAttributes>
  implements MetaModuleAttributes
{
  declare moduleId: string | null
  declare schemaName: string
  declare tableName: string
  declare currentVersion: number
  declare apiBasePath: string | null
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
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      schemaName: {
        type: DataTypes.STRING(100),
        field: 'schema_name',
        allowNull: false,
      },
      tableName: {
        type: DataTypes.STRING(150),
        field: 'table_name',
        allowNull: false,
      },
      currentVersion: {
        type: DataTypes.INTEGER,
        field: 'current_version',
        allowNull: false,
        defaultValue: 0,
      },
      apiBasePath: {
        type: DataTypes.STRING(255),
        field: 'api_base_path',
        allowNull: true,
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
