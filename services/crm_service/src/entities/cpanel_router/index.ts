import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initCpanelRouterDomainsRouteEntity } from './cpanel_router.domains_route/cpanel_router.domains_route.entity'
import { initCpanelRouterMigrationsDetailsEntity } from './cpanel_router.migrations_details/cpanel_router.migrations_details.entity'
import { initCpanelRouterMasterPasswordsEntity } from './cpanel_router.master_passwords/cpanel_router.master_passwords.entity'
import { initCpanelRouterSkeletonDbDetailsEntity } from './cpanel_router.skeleton_db_details/cpanel_router.skeleton_db_details.entity'
import { initCpanelRouterTenantRegistrationsEntity } from './cpanel_router.tenant_registrations/cpanel_router.tenant_registrations.entity'
import { initCpanelRouterProvisioningRunsEntity } from './cpanel_router.provisioning_runs/cpanel_router.provisioning_runs.entity'

export type GeneratedModels = {
  cpanel_router_domains_route: ReturnType<typeof initCpanelRouterDomainsRouteEntity>;
  cpanel_router_migrations_details: ReturnType<typeof initCpanelRouterMigrationsDetailsEntity>;
  cpanel_router_master_passwords: ReturnType<typeof initCpanelRouterMasterPasswordsEntity>;
  cpanel_router_skeleton_db_details: ReturnType<typeof initCpanelRouterSkeletonDbDetailsEntity>;
  cpanel_router_tenant_registrations: ReturnType<typeof initCpanelRouterTenantRegistrationsEntity>;
  cpanel_router_provisioning_runs: ReturnType<typeof initCpanelRouterProvisioningRunsEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
    cpanel_router_domains_route: initCpanelRouterDomainsRouteEntity(sequelize),
    cpanel_router_migrations_details: initCpanelRouterMigrationsDetailsEntity(sequelize),
    cpanel_router_master_passwords: initCpanelRouterMasterPasswordsEntity(sequelize),
    cpanel_router_skeleton_db_details: initCpanelRouterSkeletonDbDetailsEntity(sequelize),
    cpanel_router_tenant_registrations: initCpanelRouterTenantRegistrationsEntity(sequelize),
    cpanel_router_provisioning_runs: initCpanelRouterProvisioningRunsEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['domains_route']
    if (target) {
      models.cpanel_router_domains_route.belongsTo(target, { as: 'parentRoute', foreignKey: 'parentRouteId', targetKey: 'routeId', onDelete: 'SET NULL' })
      target.hasMany(models.cpanel_router_domains_route, { as: 'cpanelRouter.domainsRouteByParentRouteId', foreignKey: 'parentRouteId', sourceKey: 'routeId', onDelete: 'SET NULL' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['domains_route']
    if (target) {
      models.cpanel_router_tenant_registrations.belongsTo(target, { as: 'route', foreignKey: 'routeId', targetKey: 'routeId', onDelete: 'SET NULL' })
      target.hasMany(models.cpanel_router_tenant_registrations, { as: 'cpanelRouter.tenantRegistrationsByRouteId', foreignKey: 'routeId', sourceKey: 'routeId', onDelete: 'SET NULL' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenant_registrations']
    if (target) {
      models.cpanel_router_provisioning_runs.belongsTo(target, { as: 'registration', foreignKey: 'registrationId', targetKey: 'registrationId', onDelete: 'CASCADE' })
      target.hasMany(models.cpanel_router_provisioning_runs, { as: 'cpanelRouter.provisioningRunsByRegistrationId', foreignKey: 'registrationId', sourceKey: 'registrationId', onDelete: 'CASCADE' })
    }
  }
}
