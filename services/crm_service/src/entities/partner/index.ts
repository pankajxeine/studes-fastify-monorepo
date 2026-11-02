import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initPartnerSalesAgentEntity } from './partner_sales_agent/partner_sales_agent.entity'
import { initPartnerAgentHierarchyEntity } from './partner_agent_hierarchy/partner_agent_hierarchy.entity'

export type GeneratedModels = {
  partner_sales_agent: ReturnType<typeof initPartnerSalesAgentEntity>;
  partner_agent_hierarchy: ReturnType<typeof initPartnerAgentHierarchyEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      partner_sales_agent: initPartnerSalesAgentEntity(sequelize),
      partner_agent_hierarchy: initPartnerAgentHierarchyEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.partner_sales_agent.belongsTo(target, { as: 'appUser', foreignKey: 'appUserId', targetKey: 'appUserId' })
      target.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgentByAppUserId', foreignKey: 'appUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.partner_sales_agent.belongsTo(target, { as: 'country', foreignKey: 'countryCode', targetKey: 'countryCode' })
      target.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgentByCountryCode', foreignKey: 'countryCode', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_territory']
    if (target) {
      models.partner_sales_agent.belongsTo(target, { as: 'territory', foreignKey: 'territoryId', targetKey: 'territoryId' })
      target.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgentByTerritoryId', foreignKey: 'territoryId', sourceKey: 'territoryId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.partner_sales_agent.belongsTo(target, { as: 'branch', foreignKey: 'branchId', targetKey: 'branchId' })
      target.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgentByBranchId', foreignKey: 'branchId', sourceKey: 'branchId' })
    }
  }
  models.partner_sales_agent.belongsTo(models.partner_sales_agent, { as: 'parentAgent', foreignKey: 'parentAgentId', targetKey: 'salesAgentId' })
  models.partner_sales_agent.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgent', foreignKey: 'parentAgentId', sourceKey: 'salesAgentId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.partner_sales_agent.belongsTo(target, { as: 'payoutCurrency', foreignKey: 'payoutCurrencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.partner_sales_agent, { as: 'partnerSalesAgentByPayoutCurrencyCode', foreignKey: 'payoutCurrencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.partner_agent_hierarchy.belongsTo(models.partner_sales_agent, { as: 'ancestor', foreignKey: 'ancestorId', targetKey: 'salesAgentId', onDelete: 'CASCADE' })
  models.partner_sales_agent.hasMany(models.partner_agent_hierarchy, { as: 'partnerAgentHierarchy', foreignKey: 'ancestorId', sourceKey: 'salesAgentId', onDelete: 'CASCADE' })
  models.partner_agent_hierarchy.belongsTo(models.partner_sales_agent, { as: 'descendant', foreignKey: 'descendantId', targetKey: 'salesAgentId', onDelete: 'CASCADE' })
  models.partner_sales_agent.hasMany(models.partner_agent_hierarchy, { as: 'partnerAgentHierarchyByDescendantId', foreignKey: 'descendantId', sourceKey: 'salesAgentId', onDelete: 'CASCADE' })
}
