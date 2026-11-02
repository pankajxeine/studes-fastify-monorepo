import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initSubscriptionSubscriptionEntity } from './subscription_subscription/subscription_subscription.entity'
import { initSubscriptionSubscriptionItemEntity } from './subscription_subscription_item/subscription_subscription_item.entity'
import { initSubscriptionSubscriptionChangeEntity } from './subscription_subscription_change/subscription_subscription_change.entity'
import { initSubscriptionSubscriptionDiscountEntity } from './subscription_subscription_discount/subscription_subscription_discount.entity'

export type GeneratedModels = {
  subscription_subscription: ReturnType<typeof initSubscriptionSubscriptionEntity>;
  subscription_subscription_item: ReturnType<typeof initSubscriptionSubscriptionItemEntity>;
  subscription_subscription_change: ReturnType<typeof initSubscriptionSubscriptionChangeEntity>;
  subscription_subscription_discount: ReturnType<typeof initSubscriptionSubscriptionDiscountEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      subscription_subscription: initSubscriptionSubscriptionEntity(sequelize),
      subscription_subscription_item: initSubscriptionSubscriptionItemEntity(sequelize),
      subscription_subscription_change: initSubscriptionSubscriptionChangeEntity(sequelize),
      subscription_subscription_discount: initSubscriptionSubscriptionDiscountEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.subscription_subscription.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.subscription_subscription, { as: 'subscriptionSubscriptionByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_version']
    if (target) {
      models.subscription_subscription.belongsTo(target, { as: 'planVersion', foreignKey: 'planVersionId', targetKey: 'planVersionId' })
      target.hasMany(models.subscription_subscription, { as: 'subscriptionSubscriptionByPlanVersionId', foreignKey: 'planVersionId', sourceKey: 'planVersionId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_price']
    if (target) {
      models.subscription_subscription.belongsTo(target, { as: 'planPrice', foreignKey: 'planPriceId', targetKey: 'planPriceId' })
      target.hasMany(models.subscription_subscription, { as: 'subscriptionSubscriptionByPlanPriceId', foreignKey: 'planPriceId', sourceKey: 'planPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_quote']
    if (target) {
      models.subscription_subscription.belongsTo(target, { as: 'quote', foreignKey: 'quoteId', targetKey: 'quoteId' })
      target.hasMany(models.subscription_subscription, { as: 'subscriptionSubscriptionByQuoteId', foreignKey: 'quoteId', sourceKey: 'quoteId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.subscription_subscription.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.subscription_subscription, { as: 'subscriptionSubscriptionBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  models.subscription_subscription_item.belongsTo(models.subscription_subscription, { as: 'subscription', foreignKey: 'subscriptionId', targetKey: 'subscriptionId', onDelete: 'CASCADE' })
  models.subscription_subscription.hasMany(models.subscription_subscription_item, { as: 'subscriptionSubscriptionItem', foreignKey: 'subscriptionId', sourceKey: 'subscriptionId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_addon_price']
    if (target) {
      models.subscription_subscription_item.belongsTo(target, { as: 'addonPrice', foreignKey: 'addonPriceId', targetKey: 'addonPriceId' })
      target.hasMany(models.subscription_subscription_item, { as: 'subscriptionSubscriptionItemByAddonPriceId', foreignKey: 'addonPriceId', sourceKey: 'addonPriceId' })
    }
  }
  models.subscription_subscription_change.belongsTo(models.subscription_subscription, { as: 'subscription', foreignKey: 'subscriptionId', targetKey: 'subscriptionId' })
  models.subscription_subscription.hasMany(models.subscription_subscription_change, { as: 'subscriptionSubscriptionChange', foreignKey: 'subscriptionId', sourceKey: 'subscriptionId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_version']
    if (target) {
      models.subscription_subscription_change.belongsTo(target, { as: 'fromPlanVersion', foreignKey: 'fromPlanVersionId', targetKey: 'planVersionId' })
      target.hasMany(models.subscription_subscription_change, { as: 'subscriptionSubscriptionChangeByFromPlanVersionId', foreignKey: 'fromPlanVersionId', sourceKey: 'planVersionId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_version']
    if (target) {
      models.subscription_subscription_change.belongsTo(target, { as: 'toPlanVersion', foreignKey: 'toPlanVersionId', targetKey: 'planVersionId' })
      target.hasMany(models.subscription_subscription_change, { as: 'subscriptionSubscriptionChangeByToPlanVersionId', foreignKey: 'toPlanVersionId', sourceKey: 'planVersionId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.subscription_subscription_change.belongsTo(target, { as: 'requestedByUser', foreignKey: 'requestedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.subscription_subscription_change, { as: 'subscriptionSubscriptionChangeByRequestedByUserId', foreignKey: 'requestedByUserId', sourceKey: 'appUserId' })
    }
  }
  models.subscription_subscription_discount.belongsTo(models.subscription_subscription, { as: 'subscription', foreignKey: 'subscriptionId', targetKey: 'subscriptionId', onDelete: 'CASCADE' })
  models.subscription_subscription.hasMany(models.subscription_subscription_discount, { as: 'subscriptionSubscriptionDiscount', foreignKey: 'subscriptionId', sourceKey: 'subscriptionId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_coupon']
    if (target) {
      models.subscription_subscription_discount.belongsTo(target, { as: 'coupon', foreignKey: 'couponId', targetKey: 'couponId' })
      target.hasMany(models.subscription_subscription_discount, { as: 'subscriptionSubscriptionDiscountByCouponId', foreignKey: 'couponId', sourceKey: 'couponId' })
    }
  }
}
