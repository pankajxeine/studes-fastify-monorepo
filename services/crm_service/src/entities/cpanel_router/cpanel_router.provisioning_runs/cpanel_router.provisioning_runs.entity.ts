import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterProvisioningRunsAttributes = {
  provisioningRunId: string | null
  registrationId: string
  scriptName: string
  status?: string
  startedAt?: Date | null
  finishedAt?: Date | null
  output?: unknown
  errorMessage?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterProvisioningRunsCreationAttributes = Optional<CpanelRouterProvisioningRunsAttributes, "status" | "startedAt" | "finishedAt" | "output" | "errorMessage" | "createdAt" | "updatedAt">

export class CpanelRouterProvisioningRunsEntity
  extends Model<CpanelRouterProvisioningRunsAttributes, CpanelRouterProvisioningRunsCreationAttributes>
  implements CpanelRouterProvisioningRunsAttributes {
  declare provisioningRunId: string | null
  declare registrationId: string
  declare scriptName: string
  declare status: string
  declare startedAt: Date | null
  declare finishedAt: Date | null
  declare output: unknown
  declare errorMessage: string | null
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterProvisioningRunsEntity(sequelize: Sequelize): typeof CpanelRouterProvisioningRunsEntity {
  CpanelRouterProvisioningRunsEntity.init(
    {
      provisioningRunId: {
        type: DataTypes.UUID,
        field: 'provisioning_run_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      registrationId: {
        type: DataTypes.UUID,
        field: 'registration_id',
        allowNull: false,
        references: { model: 'tenant_registrations', key: 'registration_id' },
        onDelete: 'CASCADE',
      },
      scriptName: {
        type: DataTypes.TEXT,
        field: 'script_name',
        allowNull: false,
      },
      status: {
        type: DataTypes.TEXT,
        field: 'status',
        allowNull: false,
        defaultValue: "queued",
      },
      startedAt: {
        type: DataTypes.DATE,
        field: 'started_at',
        allowNull: true,
      },
      finishedAt: {
        type: DataTypes.DATE,
        field: 'finished_at',
        allowNull: true,
      },
      output: {
        type: DataTypes.JSONB,
        field: 'output',
        allowNull: false,
        defaultValue: "{}",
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
      tableName: 'cpanel_router.provisioning_runs',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return CpanelRouterProvisioningRunsEntity
}
