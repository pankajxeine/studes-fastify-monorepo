import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterTenantRegistrationsAttributes = {
  registrationId: string | null
  tenantId: string
  routeId?: string | null
  status?: string
  requestedAt?: Date
  completedAt?: Date | null
  errorMessage?: string | null
  metadata?: unknown
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterTenantRegistrationsCreationAttributes = Optional<CpanelRouterTenantRegistrationsAttributes, "routeId" | "status" | "requestedAt" | "completedAt" | "errorMessage" | "metadata" | "createdAt" | "updatedAt">

export class CpanelRouterTenantRegistrationsEntity
  extends Model<CpanelRouterTenantRegistrationsAttributes, CpanelRouterTenantRegistrationsCreationAttributes>
  implements CpanelRouterTenantRegistrationsAttributes {
  declare registrationId: string | null
  declare tenantId: string
  declare routeId: string | null
  declare status: string
  declare requestedAt: Date
  declare completedAt: Date | null
  declare errorMessage: string | null
  declare metadata: unknown
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterTenantRegistrationsEntity(sequelize: Sequelize): typeof CpanelRouterTenantRegistrationsEntity {
  CpanelRouterTenantRegistrationsEntity.init(
    {
      registrationId: {
        type: DataTypes.UUID,
        field: 'registration_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      tenantId: {
        type: DataTypes.UUID,
        field: 'tenant_id',
        allowNull: false,
        unique: true,
      },
      routeId: {
        type: DataTypes.UUID,
        field: 'route_id',
        allowNull: true,
        references: { model: 'domains_route', key: 'route_id' },
        onDelete: 'SET NULL',
      },
      status: {
        type: DataTypes.TEXT,
        field: 'status',
        allowNull: false,
        defaultValue: "provisioning",
      },
      requestedAt: {
        type: DataTypes.DATE,
        field: 'requested_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      completedAt: {
        type: DataTypes.DATE,
        field: 'completed_at',
        allowNull: true,
      },
      errorMessage: {
        type: DataTypes.TEXT,
        field: 'error_message',
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        field: 'metadata',
        allowNull: false,
        defaultValue: "{}",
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
      tableName: 'cpanel_router.tenant_registrations',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return CpanelRouterTenantRegistrationsEntity
}
