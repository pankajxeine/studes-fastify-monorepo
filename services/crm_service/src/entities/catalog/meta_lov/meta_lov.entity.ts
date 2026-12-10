import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type MetaLovAttributes = {
  lovId: string | null
  lovType: string
  code: string
  label: string
  parentId?: string | null
  sortOrder?: number
  attributes?: unknown
  isActive?: boolean
  createdAt?: Date
  updatedAt?: Date
}

export type MetaLovCreationAttributes = Optional<MetaLovAttributes, "parentId" | "sortOrder" | "attributes" | "isActive" | "createdAt" | "updatedAt">

export class MetaLovEntity
  extends Model<MetaLovAttributes, MetaLovCreationAttributes>
  implements MetaLovAttributes
{
  declare lovId: string | null
  declare lovType: string
  declare code: string
  declare label: string
  declare parentId: string | null
  declare sortOrder: number
  declare attributes: unknown
  declare isActive: boolean
  declare createdAt: Date
  declare updatedAt: Date
}

export function initMetaLovEntity(sequelize: Sequelize): typeof MetaLovEntity {
  MetaLovEntity.init(
    {
      lovId: {
        type: DataTypes.UUID,
        field: 'lov_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      lovType: {
        type: DataTypes.STRING(100),
        field: 'lov_type',
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(100),
        field: 'code',
        allowNull: false,
      },
      label: {
        type: DataTypes.STRING(500),
        field: 'label',
        allowNull: false,
      },
      parentId: {
        type: DataTypes.UUID,
        field: 'parent_id',
        allowNull: true,
        references: { model: 'meta_lov', key: 'lov_id' },
        onDelete: 'RESTRICT',
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        field: 'sort_order',
        allowNull: false,
        defaultValue: 0,
      },
      attributes: {
        type: DataTypes.JSONB,
        field: 'attributes',
        allowNull: false,
        defaultValue: "{}",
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
      tableName: 'meta_lov',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['lov_type', 'code'] },
      { unique: true, fields: ['lov_id', 'lov_type'] }
      ]
    }
  )
  return MetaLovEntity
}
