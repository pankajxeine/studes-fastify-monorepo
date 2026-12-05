import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterSkeletonDbDetailsAttributes = {
  skeletonDbId: string | null
  databaseName: string
  schemaName?: string | null
  environment?: string | null
  industry: string
  templateVersion?: string
  status?: string
  configuration?: unknown
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterSkeletonDbDetailsCreationAttributes = Optional<CpanelRouterSkeletonDbDetailsAttributes, "schemaName" | "environment" | "templateVersion" | "status" | "configuration" | "createdAt" | "updatedAt">

export class CpanelRouterSkeletonDbDetailsEntity
  extends Model<CpanelRouterSkeletonDbDetailsAttributes, CpanelRouterSkeletonDbDetailsCreationAttributes>
  implements CpanelRouterSkeletonDbDetailsAttributes {
  declare skeletonDbId: string | null
  declare databaseName: string
  declare schemaName: string | null
  declare environment: string | null
  declare industry: string
  declare templateVersion: string
  declare status: string
  declare configuration: unknown
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterSkeletonDbDetailsEntity(sequelize: Sequelize): typeof CpanelRouterSkeletonDbDetailsEntity {
  CpanelRouterSkeletonDbDetailsEntity.init(
    {
      skeletonDbId: {
        type: DataTypes.UUID,
        field: 'skeleton_db_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      databaseName: {
        type: DataTypes.TEXT,
        field: 'database_name',
        allowNull: false,
        unique: true,
      },
      schemaName: {
        type: DataTypes.TEXT,
        field: 'schema_name',
        allowNull: true,
      },
      environment: {
        type: DataTypes.TEXT,
        field: 'environment',
        allowNull: true,
      },
      industry: {
        type: DataTypes.TEXT,
        field: 'industry',
        allowNull: false,
      },
      templateVersion: {
        type: DataTypes.TEXT,
        field: 'template_version',
        allowNull: false,
        defaultValue: "1",
      },
      status: {
        type: DataTypes.TEXT,
        field: 'status',
        allowNull: false,
        defaultValue: "active",
      },
      configuration: {
        type: DataTypes.JSONB,
        field: 'configuration',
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
      tableName: 'cpanel_router.skeleton_db_details',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return CpanelRouterSkeletonDbDetailsEntity
}
