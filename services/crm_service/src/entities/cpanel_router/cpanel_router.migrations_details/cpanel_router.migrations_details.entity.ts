import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterMigrationsDetailsAttributes = {
  migrationId: string | null
  tenantId: string
  schemaName: string
  folder?: string | null
  yearFolder?: string | null
  fileName: string
  checksum?: string | null
  status?: string
  executionStartedAt?: Date | null
  executionFinishedAt?: Date | null
  errorMessage?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterMigrationsDetailsCreationAttributes = Optional<CpanelRouterMigrationsDetailsAttributes, "folder" | "yearFolder" | "checksum" | "status" | "executionStartedAt" | "executionFinishedAt" | "errorMessage" | "createdAt" | "updatedAt">

export class CpanelRouterMigrationsDetailsEntity
  extends Model<CpanelRouterMigrationsDetailsAttributes, CpanelRouterMigrationsDetailsCreationAttributes>
  implements CpanelRouterMigrationsDetailsAttributes {
  declare migrationId: string | null
  declare tenantId: string
  declare schemaName: string
  declare folder: string | null
  declare yearFolder: string | null
  declare fileName: string
  declare checksum: string | null
  declare status: string
  declare executionStartedAt: Date | null
  declare executionFinishedAt: Date | null
  declare errorMessage: string | null
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterMigrationsDetailsEntity(sequelize: Sequelize): typeof CpanelRouterMigrationsDetailsEntity {
  CpanelRouterMigrationsDetailsEntity.init(
    {
      migrationId: {
        type: DataTypes.UUID,
        field: 'migration_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      tenantId: {
        type: DataTypes.UUID,
        field: 'tenant_id',
        allowNull: false,
      },
      schemaName: {
        type: DataTypes.TEXT,
        field: 'schema_name',
        allowNull: false,
      },
      folder: {
        type: DataTypes.TEXT,
        field: 'folder',
        allowNull: true,
      },
      yearFolder: {
        type: DataTypes.TEXT,
        field: 'year_folder',
        allowNull: true,
      },
      fileName: {
        type: DataTypes.TEXT,
        field: 'file_name',
        allowNull: false,
      },
      checksum: {
        type: DataTypes.TEXT,
        field: 'checksum',
        allowNull: true,
      },
      status: {
        type: DataTypes.TEXT,
        field: 'status',
        allowNull: false,
        defaultValue: "pending",
      },
      executionStartedAt: {
        type: DataTypes.DATE,
        field: 'execution_started_at',
        allowNull: true,
      },
      executionFinishedAt: {
        type: DataTypes.DATE,
        field: 'execution_finished_at',
        allowNull: true,
      },
      errorMessage: {
        type: DataTypes.TEXT,
        field: 'error_message',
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
      tableName: 'cpanel_router.migrations_details',
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      indexes: [
        { unique: true, fields: ['tenant_id', 'file_name'] }
      ]
    }
  )
  return CpanelRouterMigrationsDetailsEntity
}
