import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initPaymentAcceptanceModeEntity } from './payment_acceptance_mode/payment_acceptance_mode.entity'
import { initPaymentMerchantAccountEntity } from './payment_merchant_account/payment_merchant_account.entity'
import { initPaymentOutletEntity } from './payment_outlet/payment_outlet.entity'
import { initPaymentPosTerminalEntity } from './payment_pos_terminal/payment_pos_terminal.entity'
import { initPaymentAcceptanceConfigurationEntity } from './payment_acceptance_configuration/payment_acceptance_configuration.entity'
import { initPaymentPaymentMethodEntity } from './payment_payment_method/payment_payment_method.entity'
import { initPaymentPaymentEntity } from './payment_payment/payment_payment.entity'
import { initPaymentPaymentAllocationEntity } from './payment_payment_allocation/payment_payment_allocation.entity'
import { initPaymentRefundEntity } from './payment_refund/payment_refund.entity'
import { initPaymentGatewayWebhookEntity } from './payment_gateway_webhook/payment_gateway_webhook.entity'
import { initPaymentReconciliationBatchEntity } from './payment_reconciliation_batch/payment_reconciliation_batch.entity'
import { initPaymentReconciliationItemEntity } from './payment_reconciliation_item/payment_reconciliation_item.entity'

export type GeneratedModels = {
  payment_acceptance_mode: ReturnType<typeof initPaymentAcceptanceModeEntity>;
  payment_merchant_account: ReturnType<typeof initPaymentMerchantAccountEntity>;
  payment_outlet: ReturnType<typeof initPaymentOutletEntity>;
  payment_pos_terminal: ReturnType<typeof initPaymentPosTerminalEntity>;
  payment_acceptance_configuration: ReturnType<typeof initPaymentAcceptanceConfigurationEntity>;
  payment_payment_method: ReturnType<typeof initPaymentPaymentMethodEntity>;
  payment_payment: ReturnType<typeof initPaymentPaymentEntity>;
  payment_payment_allocation: ReturnType<typeof initPaymentPaymentAllocationEntity>;
  payment_refund: ReturnType<typeof initPaymentRefundEntity>;
  payment_gateway_webhook: ReturnType<typeof initPaymentGatewayWebhookEntity>;
  payment_reconciliation_batch: ReturnType<typeof initPaymentReconciliationBatchEntity>;
  payment_reconciliation_item: ReturnType<typeof initPaymentReconciliationItemEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      payment_acceptance_mode: initPaymentAcceptanceModeEntity(sequelize),
      payment_merchant_account: initPaymentMerchantAccountEntity(sequelize),
      payment_outlet: initPaymentOutletEntity(sequelize),
      payment_pos_terminal: initPaymentPosTerminalEntity(sequelize),
      payment_acceptance_configuration: initPaymentAcceptanceConfigurationEntity(sequelize),
      payment_payment_method: initPaymentPaymentMethodEntity(sequelize),
      payment_payment: initPaymentPaymentEntity(sequelize),
      payment_payment_allocation: initPaymentPaymentAllocationEntity(sequelize),
      payment_refund: initPaymentRefundEntity(sequelize),
      payment_gateway_webhook: initPaymentGatewayWebhookEntity(sequelize),
      payment_reconciliation_batch: initPaymentReconciliationBatchEntity(sequelize),
      payment_reconciliation_item: initPaymentReconciliationItemEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.payment_merchant_account.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.payment_merchant_account, { as: 'paymentMerchantAccountByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.payment_merchant_account.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.payment_merchant_account, { as: 'paymentMerchantAccountByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.payment_outlet.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.payment_outlet, { as: 'paymentOutletByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  models.payment_pos_terminal.belongsTo(models.payment_outlet, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.payment_outlet.hasMany(models.payment_pos_terminal, { as: 'paymentPosTerminal', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  models.payment_pos_terminal.belongsTo(models.payment_merchant_account, { as: 'tenantApplicationPaymentMerchantAccount', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.payment_merchant_account.hasMany(models.payment_pos_terminal, { as: 'paymentPosTerminal', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  models.payment_acceptance_configuration.belongsTo(models.payment_acceptance_mode, { as: 'mode', foreignKey: 'modeCode', targetKey: 'modeCode' })
  models.payment_acceptance_mode.hasMany(models.payment_acceptance_configuration, { as: 'paymentAcceptanceConfiguration', foreignKey: 'modeCode', sourceKey: 'modeCode' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.payment_acceptance_configuration.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.payment_acceptance_configuration, { as: 'paymentAcceptanceConfigurationByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.payment_acceptance_configuration.belongsTo(models.payment_outlet, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.payment_outlet.hasMany(models.payment_acceptance_configuration, { as: 'paymentAcceptanceConfiguration', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  models.payment_acceptance_configuration.belongsTo(models.payment_merchant_account, { as: 'tenantApplicationPaymentMerchantAccount', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.payment_merchant_account.hasMany(models.payment_acceptance_configuration, { as: 'paymentAcceptanceConfiguration', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  models.payment_acceptance_configuration.belongsTo(models.payment_pos_terminal, { as: 'tenantApplicationPaymentPosTerminal', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
  models.payment_pos_terminal.hasMany(models.payment_acceptance_configuration, { as: 'paymentAcceptanceConfiguration', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['billing_billing_account']
    if (target) {
      models.payment_payment_method.belongsTo(target, { as: 'billingAccount', foreignKey: 'billingAccountId', targetKey: 'billingAccountId' })
      target.hasMany(models.payment_payment_method, { as: 'paymentPaymentMethodByBillingAccountId', foreignKey: 'billingAccountId', sourceKey: 'billingAccountId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['billing_billing_account']
    if (target) {
      models.payment_payment.belongsTo(target, { as: 'billingAccount', foreignKey: 'billingAccountId', targetKey: 'billingAccountId' })
      target.hasMany(models.payment_payment, { as: 'paymentPaymentByBillingAccountId', foreignKey: 'billingAccountId', sourceKey: 'billingAccountId' })
    }
  }
  models.payment_payment.belongsTo(models.payment_payment_method, { as: 'paymentMethod', foreignKey: 'paymentMethodId', targetKey: 'paymentMethodId' })
  models.payment_payment_method.hasMany(models.payment_payment, { as: 'paymentPayment', foreignKey: 'paymentMethodId', sourceKey: 'paymentMethodId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.payment_payment.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.payment_payment, { as: 'paymentPaymentByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.payment_payment_allocation.belongsTo(models.payment_payment, { as: 'payment', foreignKey: 'paymentId', targetKey: 'paymentId' })
  models.payment_payment.hasMany(models.payment_payment_allocation, { as: 'paymentPaymentAllocation', foreignKey: 'paymentId', sourceKey: 'paymentId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['billing_invoice']
    if (target) {
      models.payment_payment_allocation.belongsTo(target, { as: 'invoice', foreignKey: 'invoiceId', targetKey: 'invoiceId' })
      target.hasMany(models.payment_payment_allocation, { as: 'paymentPaymentAllocationByInvoiceId', foreignKey: 'invoiceId', sourceKey: 'invoiceId' })
    }
  }
  models.payment_payment_allocation.belongsTo(models.payment_payment_allocation, { as: 'reversalOf', foreignKey: 'reversalOfId', targetKey: 'paymentAllocationId' })
  models.payment_payment_allocation.hasMany(models.payment_payment_allocation, { as: 'paymentPaymentAllocation', foreignKey: 'reversalOfId', sourceKey: 'paymentAllocationId' })
  models.payment_refund.belongsTo(models.payment_payment, { as: 'payment', foreignKey: 'paymentId', targetKey: 'paymentId' })
  models.payment_payment.hasMany(models.payment_refund, { as: 'paymentRefund', foreignKey: 'paymentId', sourceKey: 'paymentId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.payment_refund.belongsTo(target, { as: 'requestedByUser', foreignKey: 'requestedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.payment_refund, { as: 'paymentRefundByRequestedByUserId', foreignKey: 'requestedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.payment_refund.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.payment_refund, { as: 'paymentRefundByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.payment_reconciliation_batch.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.payment_reconciliation_batch, { as: 'paymentReconciliationBatchByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.payment_reconciliation_batch.belongsTo(target, { as: 'closedByUser', foreignKey: 'closedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.payment_reconciliation_batch, { as: 'paymentReconciliationBatchByClosedByUserId', foreignKey: 'closedByUserId', sourceKey: 'appUserId' })
    }
  }
  models.payment_reconciliation_item.belongsTo(models.payment_reconciliation_batch, { as: 'reconciliationBatch', foreignKey: 'reconciliationBatchId', targetKey: 'reconciliationBatchId', onDelete: 'CASCADE' })
  models.payment_reconciliation_batch.hasMany(models.payment_reconciliation_item, { as: 'paymentReconciliationItem', foreignKey: 'reconciliationBatchId', sourceKey: 'reconciliationBatchId', onDelete: 'CASCADE' })
  models.payment_reconciliation_item.belongsTo(models.payment_payment, { as: 'payment', foreignKey: 'paymentId', targetKey: 'paymentId' })
  models.payment_payment.hasMany(models.payment_reconciliation_item, { as: 'paymentReconciliationItem', foreignKey: 'paymentId', sourceKey: 'paymentId' })
}
