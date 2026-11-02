import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initCrmAccountEntity } from './crm_account/crm_account.entity'
import { initCrmContactEntity } from './crm_contact/crm_contact.entity'
import { initCrmCampaignEntity } from './crm_campaign/crm_campaign.entity'
import { initCrmLeadEntity } from './crm_lead/crm_lead.entity'
import { initCrmOpportunityEntity } from './crm_opportunity/crm_opportunity.entity'
import { initCrmQuoteEntity } from './crm_quote/crm_quote.entity'
import { initCrmQuoteLineEntity } from './crm_quote_line/crm_quote_line.entity'
import { initCrmActivityEntity } from './crm_activity/crm_activity.entity'

export type GeneratedModels = {
  crm_account: ReturnType<typeof initCrmAccountEntity>;
  crm_contact: ReturnType<typeof initCrmContactEntity>;
  crm_campaign: ReturnType<typeof initCrmCampaignEntity>;
  crm_lead: ReturnType<typeof initCrmLeadEntity>;
  crm_opportunity: ReturnType<typeof initCrmOpportunityEntity>;
  crm_quote: ReturnType<typeof initCrmQuoteEntity>;
  crm_quote_line: ReturnType<typeof initCrmQuoteLineEntity>;
  crm_activity: ReturnType<typeof initCrmActivityEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      crm_account: initCrmAccountEntity(sequelize),
      crm_contact: initCrmContactEntity(sequelize),
      crm_campaign: initCrmCampaignEntity(sequelize),
      crm_lead: initCrmLeadEntity(sequelize),
      crm_opportunity: initCrmOpportunityEntity(sequelize),
      crm_quote: initCrmQuoteEntity(sequelize),
      crm_quote_line: initCrmQuoteLineEntity(sequelize),
      crm_activity: initCrmActivityEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_industry']
    if (target) {
      models.crm_account.belongsTo(target, { as: 'industry', foreignKey: 'industryCode', targetKey: 'industryCode' })
      target.hasMany(models.crm_account, { as: 'crmAccountByIndustryCode', foreignKey: 'industryCode', sourceKey: 'industryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.crm_account.belongsTo(target, { as: 'country', foreignKey: 'countryCode', targetKey: 'countryCode' })
      target.hasMany(models.crm_account, { as: 'crmAccountByCountryCode', foreignKey: 'countryCode', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_account.belongsTo(target, { as: 'ownerUser', foreignKey: 'ownerUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_account, { as: 'crmAccountByOwnerUserId', foreignKey: 'ownerUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.crm_account.belongsTo(target, { as: 'branch', foreignKey: 'branchId', targetKey: 'branchId' })
      target.hasMany(models.crm_account, { as: 'crmAccountByBranchId', foreignKey: 'branchId', sourceKey: 'branchId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_territory']
    if (target) {
      models.crm_account.belongsTo(target, { as: 'territory', foreignKey: 'territoryId', targetKey: 'territoryId' })
      target.hasMany(models.crm_account, { as: 'crmAccountByTerritoryId', foreignKey: 'territoryId', sourceKey: 'territoryId' })
    }
  }
  models.crm_account.belongsTo(models.crm_account, { as: 'parentAccount', foreignKey: 'parentAccountId', targetKey: 'accountId' })
  models.crm_account.hasMany(models.crm_account, { as: 'crmAccount', foreignKey: 'parentAccountId', sourceKey: 'accountId' })
  models.crm_contact.belongsTo(models.crm_account, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
  models.crm_account.hasMany(models.crm_contact, { as: 'crmContact', foreignKey: 'accountId', sourceKey: 'accountId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.crm_campaign.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.crm_campaign, { as: 'crmCampaignByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.crm_campaign.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.crm_campaign, { as: 'crmCampaignByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_campaign.belongsTo(target, { as: 'ownerUser', foreignKey: 'ownerUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_campaign, { as: 'crmCampaignByOwnerUserId', foreignKey: 'ownerUserId', sourceKey: 'appUserId' })
    }
  }
  models.crm_lead.belongsTo(models.crm_campaign, { as: 'campaign', foreignKey: 'campaignId', targetKey: 'campaignId' })
  models.crm_campaign.hasMany(models.crm_lead, { as: 'crmLead', foreignKey: 'campaignId', sourceKey: 'campaignId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.crm_lead.belongsTo(target, { as: 'country', foreignKey: 'countryCode', targetKey: 'countryCode' })
      target.hasMany(models.crm_lead, { as: 'crmLeadByCountryCode', foreignKey: 'countryCode', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_industry']
    if (target) {
      models.crm_lead.belongsTo(target, { as: 'industry', foreignKey: 'industryCode', targetKey: 'industryCode' })
      target.hasMany(models.crm_lead, { as: 'crmLeadByIndustryCode', foreignKey: 'industryCode', sourceKey: 'industryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.crm_lead.belongsTo(target, { as: 'interestedApplication', foreignKey: 'interestedApplicationId', targetKey: 'applicationId' })
      target.hasMany(models.crm_lead, { as: 'crmLeadByInterestedApplicationId', foreignKey: 'interestedApplicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_lead.belongsTo(target, { as: 'ownerUser', foreignKey: 'ownerUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_lead, { as: 'crmLeadByOwnerUserId', foreignKey: 'ownerUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.crm_lead.belongsTo(target, { as: 'branch', foreignKey: 'branchId', targetKey: 'branchId' })
      target.hasMany(models.crm_lead, { as: 'crmLeadByBranchId', foreignKey: 'branchId', sourceKey: 'branchId' })
    }
  }
  models.crm_lead.belongsTo(models.crm_account, { as: 'convertedAccount', foreignKey: 'convertedAccountId', targetKey: 'accountId' })
  models.crm_account.hasMany(models.crm_lead, { as: 'crmLead', foreignKey: 'convertedAccountId', sourceKey: 'accountId' })
  models.crm_opportunity.belongsTo(models.crm_account, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
  models.crm_account.hasMany(models.crm_opportunity, { as: 'crmOpportunity', foreignKey: 'accountId', sourceKey: 'accountId' })
  models.crm_opportunity.belongsTo(models.crm_lead, { as: 'lead', foreignKey: 'leadId', targetKey: 'leadId' })
  models.crm_lead.hasMany(models.crm_opportunity, { as: 'crmOpportunity', foreignKey: 'leadId', sourceKey: 'leadId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.crm_opportunity.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.crm_opportunity, { as: 'crmOpportunityByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.crm_opportunity.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.crm_opportunity, { as: 'crmOpportunityByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_opportunity.belongsTo(target, { as: 'ownerUser', foreignKey: 'ownerUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_opportunity, { as: 'crmOpportunityByOwnerUserId', foreignKey: 'ownerUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.crm_opportunity.belongsTo(target, { as: 'branch', foreignKey: 'branchId', targetKey: 'branchId' })
      target.hasMany(models.crm_opportunity, { as: 'crmOpportunityByBranchId', foreignKey: 'branchId', sourceKey: 'branchId' })
    }
  }
  models.crm_quote.belongsTo(models.crm_opportunity, { as: 'opportunity', foreignKey: 'opportunityId', targetKey: 'opportunityId' })
  models.crm_opportunity.hasMany(models.crm_quote, { as: 'crmQuote', foreignKey: 'opportunityId', sourceKey: 'opportunityId' })
  models.crm_quote.belongsTo(models.crm_account, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
  models.crm_account.hasMany(models.crm_quote, { as: 'crmQuote', foreignKey: 'accountId', sourceKey: 'accountId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_price_book']
    if (target) {
      models.crm_quote.belongsTo(target, { as: 'priceBook', foreignKey: 'priceBookId', targetKey: 'priceBookId' })
      target.hasMany(models.crm_quote, { as: 'crmQuoteByPriceBookId', foreignKey: 'priceBookId', sourceKey: 'priceBookId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_coupon']
    if (target) {
      models.crm_quote.belongsTo(target, { as: 'coupon', foreignKey: 'couponId', targetKey: 'couponId' })
      target.hasMany(models.crm_quote, { as: 'crmQuoteByCouponId', foreignKey: 'couponId', sourceKey: 'couponId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_quote.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_quote, { as: 'crmQuoteByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  models.crm_quote.belongsTo(models.crm_contact, { as: 'acceptedByContact', foreignKey: 'acceptedByContactId', targetKey: 'contactId' })
  models.crm_contact.hasMany(models.crm_quote, { as: 'crmQuote', foreignKey: 'acceptedByContactId', sourceKey: 'contactId' })
  models.crm_quote_line.belongsTo(models.crm_quote, { as: 'quote', foreignKey: 'quoteId', targetKey: 'quoteId', onDelete: 'CASCADE' })
  models.crm_quote.hasMany(models.crm_quote_line, { as: 'crmQuoteLine', foreignKey: 'quoteId', sourceKey: 'quoteId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_price']
    if (target) {
      models.crm_quote_line.belongsTo(target, { as: 'planPrice', foreignKey: 'planPriceId', targetKey: 'planPriceId' })
      target.hasMany(models.crm_quote_line, { as: 'crmQuoteLineByPlanPriceId', foreignKey: 'planPriceId', sourceKey: 'planPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_addon_price']
    if (target) {
      models.crm_quote_line.belongsTo(target, { as: 'addonPrice', foreignKey: 'addonPriceId', targetKey: 'addonPriceId' })
      target.hasMany(models.crm_quote_line, { as: 'crmQuoteLineByAddonPriceId', foreignKey: 'addonPriceId', sourceKey: 'addonPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.crm_activity.belongsTo(target, { as: 'ownerUser', foreignKey: 'ownerUserId', targetKey: 'appUserId' })
      target.hasMany(models.crm_activity, { as: 'crmActivityByOwnerUserId', foreignKey: 'ownerUserId', sourceKey: 'appUserId' })
    }
  }
}
