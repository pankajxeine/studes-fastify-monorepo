import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type MetaModuleVersionAttributes = {
  moduleVersionId: string | null
  moduleId: string
  versionNo?: number
  schemaJson: unknown
  publicationStatus?: string
  publishedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export type MetaModuleVersionCreationAttributes = Optional<MetaModuleVersionAttributes, "versionNo" | "publicationStatus" | "publishedAt" | "createdAt" | "updatedAt">

export class MetaModuleVersionEntity
  extends Model<MetaModuleVersionAttributes, MetaModuleVersionCreationAttributes>
  implements MetaModuleVersionAttributes
{
  declare moduleVersionId: string | null
  declare moduleId: string
  declare versionNo: number
  declare schemaJson: unknown
  declare publicationStatus: string
  declare publishedAt: Date | null
  declare createdAt: Date
  declare updatedAt: Date
}

export function initMetaModuleVersionEntity(sequelize: Sequelize): typeof MetaModuleVersionEntity {
  MetaModuleVersionEntity.init(
    {
      moduleVersionId: {
        type: DataTypes.UUID,
        field: 'module_version_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      moduleId: {
        type: DataTypes.UUID,
        field: 'module_id',
        allowNull: false,
        references: { model: 'meta_module', key: 'module_id' },
        onDelete: 'RESTRICT',
      },
      versionNo: {
        type: DataTypes.INTEGER,
        field: 'version_no',
        allowNull: false,
        defaultValue: 0,
      },
      schemaJson: {
        type: DataTypes.JSONB,
        field: 'schema_json',
        allowNull: false,
      },
      publicationStatus: {
        type: DataTypes.STRING(20),
        field: 'publication_status',
        allowNull: false,
        defaultValue: "draft",
      },
      publishedAt: {
        type: DataTypes.DATE,
        field: 'published_at',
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
      tableName: 'meta_module_version',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['module_id', 'version_no'] }
      ]
    }
  )
  return MetaModuleVersionEntity
}
