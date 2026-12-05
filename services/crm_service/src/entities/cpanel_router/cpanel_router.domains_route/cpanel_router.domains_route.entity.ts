import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type CpanelRouterDomainsRouteAttributes = {
  routeId: string | null
  domain: string
  domainType: string
  parentRouteId?: string | null
  tenantId?: string | null
  schemaName?: string | null
  dbName?: string | null
  applicationCode?: string
  name?: string | null
  title?: string | null
  description?: string | null
  apiEndpoint?: string | null
  webEndpoint?: string | null
  logoUrl?: string | null
  faviconUrl?: string | null
  images?: unknown
  config?: unknown
  metadata?: unknown
  isPrimary?: boolean
  isActive?: boolean
  createdAt?: Date
  updatedAt?: Date
}

export type CpanelRouterDomainsRouteCreationAttributes = Optional<CpanelRouterDomainsRouteAttributes, "parentRouteId" | "tenantId" | "schemaName" | "dbName" | "applicationCode" | "name" | "title" | "description" | "apiEndpoint" | "webEndpoint" | "logoUrl" | "faviconUrl" | "images" | "config" | "metadata" | "isPrimary" | "isActive" | "createdAt" | "updatedAt">

export class CpanelRouterDomainsRouteEntity
  extends Model<CpanelRouterDomainsRouteAttributes, CpanelRouterDomainsRouteCreationAttributes>
  implements CpanelRouterDomainsRouteAttributes {
  declare routeId: string | null
  declare domain: string
  declare domainType: string
  declare parentRouteId: string | null
  declare tenantId: string | null
  declare schemaName: string | null
  declare dbName: string | null
  declare applicationCode: string
  declare name: string | null
  declare title: string | null
  declare description: string | null
  declare apiEndpoint: string | null
  declare webEndpoint: string | null
  declare logoUrl: string | null
  declare faviconUrl: string | null
  declare images: unknown
  declare config: unknown
  declare metadata: unknown
  declare isPrimary: boolean
  declare isActive: boolean
  declare createdAt: Date
  declare updatedAt: Date
}

export function initCpanelRouterDomainsRouteEntity(sequelize: Sequelize): typeof CpanelRouterDomainsRouteEntity {
  CpanelRouterDomainsRouteEntity.init(
    {
      routeId: {
        type: DataTypes.UUID,
        field: 'route_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      domain: {
        type: DataTypes.TEXT,
        field: 'domain',
        allowNull: false,
        unique: true,
      },
      domainType: {
        type: DataTypes.TEXT,
        field: 'domain_type',
        allowNull: false,
      },
      parentRouteId: {
        type: DataTypes.UUID,
        field: 'parent_route_id',
        allowNull: true,
        references: { model: 'domains_route', key: 'route_id' },
        onDelete: 'SET NULL',
      },
      tenantId: {
        type: DataTypes.UUID,
        field: 'tenant_id',
        allowNull: true,
      },
      schemaName: {
        type: DataTypes.TEXT,
        field: 'schema_name',
        allowNull: true,
      },
      dbName: {
        type: DataTypes.TEXT,
        field: 'db_name',
        allowNull: true,
      },
      applicationCode: {
        type: DataTypes.TEXT,
        field: 'application_code',
        allowNull: false,
        defaultValue: "crm",
      },
      name: {
        type: DataTypes.TEXT,
        field: 'name',
        allowNull: true,
      },
      title: {
        type: DataTypes.TEXT,
        field: 'title',
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        field: 'description',
        allowNull: true,
      },
      apiEndpoint: {
        type: DataTypes.TEXT,
        field: 'api_endpoint',
        allowNull: true,
      },
      webEndpoint: {
        type: DataTypes.TEXT,
        field: 'web_endpoint',
        allowNull: true,
      },
      logoUrl: {
        type: DataTypes.TEXT,
        field: 'logo_url',
        allowNull: true,
      },
      faviconUrl: {
        type: DataTypes.TEXT,
        field: 'favicon_url',
        allowNull: true,
      },
      images: {
        type: DataTypes.JSONB,
        field: 'images',
        allowNull: false,
        defaultValue: "[]",
      },
      config: {
        type: DataTypes.JSONB,
        field: 'config',
        allowNull: false,
        defaultValue: "{}",
      },
      metadata: {
        type: DataTypes.JSONB,
        field: 'metadata',
        allowNull: false,
        defaultValue: "{}",
      },
      isPrimary: {
        type: DataTypes.BOOLEAN,
        field: 'is_primary',
        allowNull: false,
        defaultValue: false,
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
      tableName: 'cpanel_router.domains_route',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return CpanelRouterDomainsRouteEntity
}
