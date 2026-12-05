import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initBillingDunningPolicyEntity } from './billing_dunning_policy/billing_dunning_policy.entity'
import { initBillingDunningStepEntity } from './billing_dunning_step/billing_dunning_step.entity'
import { initBillingBillingAccountEntity } from './billing_billing_account/billing_billing_account.entity'
import { initBillingNumberSeriesEntity } from './billing_number_series/billing_number_series.entity'
import { initBillingInvoiceEntity } from './billing_invoice/billing_invoice.entity'
import { initBillingInvoiceLineEntity } from './billing_invoice_line/billing_invoice_line.entity'
import { initBillingCreditNoteEntity } from './billing_credit_note/billing_credit_note.entity'
import { initBillingDunningRunEntity } from './billing_dunning_run/billing_dunning_run.entity'

export type GeneratedModels = {
  billing_dunning_policy: ReturnType<typeof initBillingDunningPolicyEntity>;
  billing_dunning_step: ReturnType<typeof initBillingDunningStepEntity>;
  billing_billing_account: ReturnType<typeof initBillingBillingAccountEntity>;
  billing_number_series: ReturnType<typeof initBillingNumberSeriesEntity>;
  billing_invoice: ReturnType<typeof initBillingInvoiceEntity>;
  billing_invoice_line: ReturnType<typeof initBillingInvoiceLineEntity>;
  billing_credit_note: ReturnType<typeof initBillingCreditNoteEntity>;
  billing_dunning_run: ReturnType<typeof initBillingDunningRunEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      billing_dunning_policy: initBillingDunningPolicyEntity(sequelize),
      billing_dunning_step: initBillingDunningStepEntity(sequelize),
      billing_billing_account: initBillingBillingAccountEntity(sequelize),
      billing_number_series: initBillingNumberSeriesEntity(sequelize),
      billing_invoice: initBillingInvoiceEntity(sequelize),
      billing_invoice_line: initBillingInvoiceLineEntity(sequelize),
      billing_credit_note: initBillingCreditNoteEntity(sequelize),
      billing_dunning_run: initBillingDunningRunEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  models.billing_dunning_step.belongsTo(models.billing_dunning_policy, { as: 'dunningPolicy', foreignKey: 'dunningPolicyId', targetKey: 'dunningPolicyId', onDelete: 'CASCADE' })
  models.billing_dunning_policy.hasMany(models.billing_dunning_step, { as: 'billingDunningStep', foreignKey: 'dunningPolicyId', sourceKey: 'dunningPolicyId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_account']
    if (target) {
      models.billing_billing_account.belongsTo(target, { as: 'account', foreignKey: 'accountId', targetKey: 'accountId' })
      target.hasMany(models.billing_billing_account, { as: 'billingBillingAccountByAccountId', foreignKey: 'accountId', sourceKey: 'accountId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_legal_entity']
    if (target) {
      models.billing_billing_account.belongsTo(target, { as: 'legalEntity', foreignKey: 'legalEntityId', targetKey: 'legalEntityId' })
      target.hasMany(models.billing_billing_account, { as: 'billingBillingAccountByLegalEntityId', foreignKey: 'legalEntityId', sourceKey: 'legalEntityId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.billing_billing_account.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.billing_billing_account, { as: 'billingBillingAccountByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_tax_jurisdiction']
    if (target) {
      models.billing_billing_account.belongsTo(target, { as: 'taxJurisdiction', foreignKey: 'taxJurisdictionCode', targetKey: 'jurisdictionCode' })
      target.hasMany(models.billing_billing_account, { as: 'billingBillingAccountByTaxJurisdictionCode', foreignKey: 'taxJurisdictionCode', sourceKey: 'jurisdictionCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['crm_contact']
    if (target) {
      models.billing_billing_account.belongsTo(target, { as: 'billToContact', foreignKey: 'billToContactId', targetKey: 'contactId' })
      target.hasMany(models.billing_billing_account, { as: 'billingBillingAccountByBillToContactId', foreignKey: 'billToContactId', sourceKey: 'contactId' })
    }
  }
  models.billing_billing_account.belongsTo(models.billing_dunning_policy, { as: 'dunningPolicy', foreignKey: 'dunningPolicyId', targetKey: 'dunningPolicyId' })
  models.billing_dunning_policy.hasMany(models.billing_billing_account, { as: 'billingBillingAccount', foreignKey: 'dunningPolicyId', sourceKey: 'dunningPolicyId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_legal_entity']
    if (target) {
      models.billing_number_series.belongsTo(target, { as: 'legalEntity', foreignKey: 'legalEntityId', targetKey: 'legalEntityId' })
      target.hasMany(models.billing_number_series, { as: 'billingNumberSeriesByLegalEntityId', foreignKey: 'legalEntityId', sourceKey: 'legalEntityId' })
    }
  }
  models.billing_invoice.belongsTo(models.billing_billing_account, { as: 'billingAccount', foreignKey: 'billingAccountId', targetKey: 'billingAccountId' })
  models.billing_billing_account.hasMany(models.billing_invoice, { as: 'billingInvoice', foreignKey: 'billingAccountId', sourceKey: 'billingAccountId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['org_legal_entity']
    if (target) {
      models.billing_invoice.belongsTo(target, { as: 'legalEntity', foreignKey: 'legalEntityId', targetKey: 'legalEntityId' })
      target.hasMany(models.billing_invoice, { as: 'billingInvoiceByLegalEntityId', foreignKey: 'legalEntityId', sourceKey: 'legalEntityId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['subscription_subscription']
    if (target) {
      models.billing_invoice.belongsTo(target, { as: 'subscription', foreignKey: 'subscriptionId', targetKey: 'subscriptionId' })
      target.hasMany(models.billing_invoice, { as: 'billingInvoiceBySubscriptionId', foreignKey: 'subscriptionId', sourceKey: 'subscriptionId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.billing_invoice.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.billing_invoice, { as: 'billingInvoiceByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.billing_invoice_line.belongsTo(models.billing_invoice, { as: 'invoice', foreignKey: 'invoiceId', targetKey: 'invoiceId', onDelete: 'CASCADE' })
  models.billing_invoice.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLine', foreignKey: 'invoiceId', sourceKey: 'invoiceId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan_price']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'planPrice', foreignKey: 'planPriceId', targetKey: 'planPriceId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineByPlanPriceId', foreignKey: 'planPriceId', sourceKey: 'planPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_addon_price']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'addonPrice', foreignKey: 'addonPriceId', targetKey: 'addonPriceId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineByAddonPriceId', foreignKey: 'addonPriceId', sourceKey: 'addonPriceId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['subscription_subscription_item']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'subscriptionItem', foreignKey: 'subscriptionItemId', targetKey: 'subscriptionItemId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineBySubscriptionItemId', foreignKey: 'subscriptionItemId', sourceKey: 'subscriptionItemId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_feature']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'feature', foreignKey: 'featureId', targetKey: 'featureId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineByFeatureId', foreignKey: 'featureId', sourceKey: 'featureId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_coupon']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'coupon', foreignKey: 'couponId', targetKey: 'couponId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineByCouponId', foreignKey: 'couponId', sourceKey: 'couponId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_tax_rate']
    if (target) {
      models.billing_invoice_line.belongsTo(target, { as: 'platformTaxRate', foreignKey: 'taxRateId', targetKey: 'taxRateId' })
      target.hasMany(models.billing_invoice_line, { as: 'billingInvoiceLineByTaxRateId', foreignKey: 'taxRateId', sourceKey: 'taxRateId' })
    }
  }
  models.billing_credit_note.belongsTo(models.billing_invoice, { as: 'invoice', foreignKey: 'invoiceId', targetKey: 'invoiceId' })
  models.billing_invoice.hasMany(models.billing_credit_note, { as: 'billingCreditNote', foreignKey: 'invoiceId', sourceKey: 'invoiceId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.billing_credit_note.belongsTo(target, { as: 'issuedByUser', foreignKey: 'issuedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.billing_credit_note, { as: 'billingCreditNoteByIssuedByUserId', foreignKey: 'issuedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.billing_credit_note.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.billing_credit_note, { as: 'billingCreditNoteByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  models.billing_dunning_run.belongsTo(models.billing_invoice, { as: 'invoice', foreignKey: 'invoiceId', targetKey: 'invoiceId' })
  models.billing_invoice.hasMany(models.billing_dunning_run, { as: 'billingDunningRun', foreignKey: 'invoiceId', sourceKey: 'invoiceId' })
}
