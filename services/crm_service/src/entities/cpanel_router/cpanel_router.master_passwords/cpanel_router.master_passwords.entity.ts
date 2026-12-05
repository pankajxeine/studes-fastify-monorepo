import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterMasterPasswordsAttributes = {
  masterPasswordId: string | null
  defaultUsername: string
  application: string
  secretRef: string
  encryptedPassword?: string | null
  fromDomain?: string | null
  lastPasswordUpdated?: Date | null
  createdBy?: string | null
  updatedBy?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterMasterPasswordsCreationAttributes = Optional<CpanelRouterMasterPasswordsAttributes, "encryptedPassword" | "fromDomain" | "lastPasswordUpdated" | "createdBy" | "updatedBy" | "createdAt" | "updatedAt">

export class CpanelRouterMasterPasswordsEntity
  extends Model<CpanelRouterMasterPasswordsAttributes, CpanelRouterMasterPasswordsCreationAttributes>
  implements CpanelRouterMasterPasswordsAttributes {
  declare masterPasswordId: string | null
  declare defaultUsername: string
  declare application: string
  declare secretRef: string
  declare encryptedPassword: string | null
  declare fromDomain: string | null
  declare lastPasswordUpdated: Date | null
  declare createdBy: string | null
  declare updatedBy: string | null
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterMasterPasswordsEntity(sequelize: Sequelize): typeof CpanelRouterMasterPasswordsEntity {
  CpanelRouterMasterPasswordsEntity.init(
    {
      masterPasswordId: {
        type: DataTypes.UUID,
        field: 'master_password_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      defaultUsername: {
        type: DataTypes.TEXT,
        field: 'default_username',
        allowNull: false,
      },
      application: {
        type: DataTypes.TEXT,
        field: 'application',
        allowNull: false,
      },
      secretRef: {
        type: DataTypes.TEXT,
        field: 'secret_ref',
        allowNull: false,
      },
      encryptedPassword: {
        type: DataTypes.TEXT,
        field: 'encrypted_password',
        allowNull: true,
      },
      fromDomain: {
        type: DataTypes.TEXT,
        field: 'from_domain',
        allowNull: true,
      },
      lastPasswordUpdated: {
        type: DataTypes.DATE,
        field: 'last_password_updated',
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.UUID,
        field: 'created_by',
        allowNull: true,
      },
      updatedBy: {
        type: DataTypes.UUID,
        field: 'updated_by',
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
      tableName: 'cpanel_router.master_passwords',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
        { unique: true, fields: ['application', 'default_username'] }
      ]
    }
  )
  return CpanelRouterMasterPasswordsEntity
}
