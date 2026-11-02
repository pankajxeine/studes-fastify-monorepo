import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initOnboardingOnboardingRequestEntity } from './onboarding_onboarding_request/onboarding_onboarding_request.entity'
import { initOnboardingChecklistItemEntity } from './onboarding_checklist_item/onboarding_checklist_item.entity'
import { initOnboardingKycDocumentEntity } from './onboarding_kyc_document/onboarding_kyc_document.entity'
import { initOnboardingApprovalRuleEntity } from './onboarding_approval_rule/onboarding_approval_rule.entity'
import { initOnboardingApprovalEntity } from './onboarding_approval/onboarding_approval.entity'

export type GeneratedModels = {
  onboarding_onboarding_request: ReturnType<typeof initOnboardingOnboardingRequestEntity>;
  onboarding_checklist_item: ReturnType<typeof initOnboardingChecklistItemEntity>;
  onboarding_kyc_document: ReturnType<typeof initOnboardingKycDocumentEntity>;
  onboarding_approval_rule: ReturnType<typeof initOnboardingApprovalRuleEntity>;
  onboarding_approval: ReturnType<typeof initOnboardingApprovalEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      onboarding_onboarding_request: initOnboardingOnboardingRequestEntity(sequelize),
      onboarding_checklist_item: initOnboardingChecklistItemEntity(sequelize),
      onboarding_kyc_document: initOnboardingKycDocumentEntity(sequelize),
      onboarding_approval_rule: initOnboardingApprovalRuleEntity(sequelize),
      onboarding_approval: initOnboardingApprovalEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_account']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByAccountId', foreignKey: 'accountId', sourceKey: 'accountId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_opportunity']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'opportunity', foreignKey: 'opportunityId', targetKey: 'opportunityId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByOpportunityId', foreignKey: 'opportunityId', sourceKey: 'opportunityId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_quote']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'quote', foreignKey: 'quoteId', targetKey: 'quoteId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByQuoteId', foreignKey: 'quoteId', sourceKey: 'quoteId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_version']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'planVersion', foreignKey: 'planVersionId', targetKey: 'planVersionId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByPlanVersionId', foreignKey: 'planVersionId', sourceKey: 'planVersionId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_price']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'planPrice', foreignKey: 'planPriceId', targetKey: 'planPriceId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByPlanPriceId', foreignKey: 'planPriceId', sourceKey: 'planPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_coupon']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'coupon', foreignKey: 'couponId', targetKey: 'couponId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByCouponId', foreignKey: 'couponId', sourceKey: 'couponId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_region']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'region', foreignKey: 'regionCode', targetKey: 'regionCode' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByRegionCode', foreignKey: 'regionCode', sourceKey: 'regionCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'dataResidencyPlatformCountry', foreignKey: 'dataResidency', targetKey: 'countryCode' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByDataResidency', foreignKey: 'dataResidency', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'parentTenant', foreignKey: 'parentTenantId', targetKey: 'tenantId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByParentTenantId', foreignKey: 'parentTenantId', sourceKey: 'tenantId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_contact']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'ownerContact', foreignKey: 'ownerContactId', targetKey: 'contactId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByOwnerContactId', foreignKey: 'ownerContactId', sourceKey: 'contactId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_contact']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'billingContact', foreignKey: 'billingContactId', targetKey: 'contactId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByBillingContactId', foreignKey: 'billingContactId', sourceKey: 'contactId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_branch']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'owningBranch', foreignKey: 'owningBranchId', targetKey: 'branchId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByOwningBranchId', foreignKey: 'owningBranchId', sourceKey: 'branchId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'submittedByUser', foreignKey: 'submittedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestBySubmittedByUserId', foreignKey: 'submittedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'tenant', foreignKey: 'tenantId', targetKey: 'tenantId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByTenantId', foreignKey: 'tenantId', sourceKey: 'tenantId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['subscription_subscription']
    if (target) {
      models.onboarding_onboarding_request.belongsTo(target, { as: 'subscription', foreignKey: 'subscriptionId', targetKey: 'subscriptionId' })
      target.hasMany(models.onboarding_onboarding_request, { as: 'onboardingOnboardingRequestBySubscriptionId', foreignKey: 'subscriptionId', sourceKey: 'subscriptionId' })
    }
  }
  models.onboarding_checklist_item.belongsTo(models.onboarding_onboarding_request, { as: 'request', foreignKey: 'requestId', targetKey: 'requestId', onDelete: 'CASCADE' })
  models.onboarding_onboarding_request.hasMany(models.onboarding_checklist_item, { as: 'onboardingChecklistItem', foreignKey: 'requestId', sourceKey: 'requestId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.onboarding_checklist_item.belongsTo(target, { as: 'completedByUser', foreignKey: 'completedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.onboarding_checklist_item, { as: 'onboardingChecklistItemByCompletedByUserId', foreignKey: 'completedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_account']
    if (target) {
      models.onboarding_kyc_document.belongsTo(target, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
      target.hasMany(models.onboarding_kyc_document, { as: 'onboardingKycDocumentByAccountId', foreignKey: 'accountId', sourceKey: 'accountId' })
    }
  }
  models.onboarding_kyc_document.belongsTo(models.onboarding_onboarding_request, { as: 'request', foreignKey: 'requestId', targetKey: 'requestId' })
  models.onboarding_onboarding_request.hasMany(models.onboarding_kyc_document, { as: 'onboardingKycDocument', foreignKey: 'requestId', sourceKey: 'requestId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.onboarding_kyc_document.belongsTo(target, { as: 'verifiedByUser', foreignKey: 'verifiedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.onboarding_kyc_document, { as: 'onboardingKycDocumentByVerifiedByUserId', foreignKey: 'verifiedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_role']
    if (target) {
      models.onboarding_approval_rule.belongsTo(target, { as: 'approverRole', foreignKey: 'approverRoleCode', targetKey: 'roleCode', onUpdate: 'CASCADE' })
      target.hasMany(models.onboarding_approval_rule, { as: 'onboardingApprovalRuleByApproverRoleCode', foreignKey: 'approverRoleCode', sourceKey: 'roleCode', onUpdate: 'CASCADE' })
    }
  }
  models.onboarding_approval.belongsTo(models.onboarding_onboarding_request, { as: 'request', foreignKey: 'requestId', targetKey: 'requestId', onDelete: 'CASCADE' })
  models.onboarding_onboarding_request.hasMany(models.onboarding_approval, { as: 'onboardingApproval', foreignKey: 'requestId', sourceKey: 'requestId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_role']
    if (target) {
      models.onboarding_approval.belongsTo(target, { as: 'approverRole', foreignKey: 'approverRoleCode', targetKey: 'roleCode', onUpdate: 'CASCADE' })
      target.hasMany(models.onboarding_approval, { as: 'onboardingApprovalByApproverRoleCode', foreignKey: 'approverRoleCode', sourceKey: 'roleCode', onUpdate: 'CASCADE' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.onboarding_approval.belongsTo(target, { as: 'decidedByUser', foreignKey: 'decidedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.onboarding_approval, { as: 'onboardingApprovalByDecidedByUserId', foreignKey: 'decidedByUserId', sourceKey: 'appUserId' })
    }
  }
}
