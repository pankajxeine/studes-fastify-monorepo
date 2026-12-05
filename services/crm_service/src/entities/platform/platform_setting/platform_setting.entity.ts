import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type PlatformSettingAttributes = {
  recordCode?: string
  settingId: string | null
  settingKey: string
  value: unknown
  description?: string | null
  isSensitive?: boolean
  createdAt?: Date
  updatedAt?: Date
  updatedBy?: string | null
}

export type PlatformSettingCreationAttributes = Optional<PlatformSettingAttributes, "recordCode" | "description" | "isSensitive" | "createdAt" | "updatedAt" | "updatedBy">

export class PlatformSettingEntity
  extends Model<PlatformSettingAttributes, PlatformSettingCreationAttributes>
  implements PlatformSettingAttributes
{
  declare recordCode: string
  declare settingId: string | null
  declare settingKey: string
  declare value: unknown
  declare description: string | null
  declare isSensitive: boolean
  declare createdAt: Date
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initPlatformSettingEntity(sequelize: Sequelize): typeof PlatformSettingEntity {
  PlatformSettingEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('platform_setting')"),
      },
      settingId: {
        type: DataTypes.UUID,
        field: 'setting_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      settingKey: {
        type: DataTypes.TEXT,
        field: 'setting_key',
        allowNull: false,
        unique: true,
      },
      value: {
        type: DataTypes.JSONB,
        field: 'value',
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        field: 'description',
        allowNull: true,
      },
      isSensitive: {
        type: DataTypes.BOOLEAN,
        field: 'is_sensitive',
        allowNull: false,
        defaultValue: false,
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
      },
      updatedBy: {
        type: DataTypes.UUID,
        field: 'updated_by',
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'platform_setting',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return PlatformSettingEntity
}
