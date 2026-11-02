import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initCommissionCommissionPlanEntity } from './commission_commission_plan/commission_commission_plan.entity'
import { initCommissionCommissionRuleEntity } from './commission_commission_rule/commission_commission_rule.entity'
import { initCommissionAgentPlanAssignmentEntity } from './commission_agent_plan_assignment/commission_agent_plan_assignment.entity'
import { initCommissionPayoutEntity } from './commission_payout/commission_payout.entity'
import { initCommissionCommissionLedgerEntity } from './commission_commission_ledger/commission_commission_ledger.entity'

export type GeneratedModels = {
  commission_commission_plan: ReturnType<typeof initCommissionCommissionPlanEntity>;
  commission_commission_rule: ReturnType<typeof initCommissionCommissionRuleEntity>;
  commission_agent_plan_assignment: ReturnType<typeof initCommissionAgentPlanAssignmentEntity>;
  commission_payout: ReturnType<typeof initCommissionPayoutEntity>;
  commission_commission_ledger: ReturnType<typeof initCommissionCommissionLedgerEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      commission_commission_plan: initCommissionCommissionPlanEntity(sequelize),
      commission_commission_rule: initCommissionCommissionRuleEntity(sequelize),
      commission_agent_plan_assignment: initCommissionAgentPlanAssignmentEntity(sequelize),
      commission_payout: initCommissionPayoutEntity(sequelize),
      commission_commission_ledger: initCommissionCommissionLedgerEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.commission_commission_plan.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.commission_commission_plan, { as: 'commissionCommissionPlanByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.commission_commission_rule.belongsTo(models.commission_commission_plan, { as: 'commissionPlan', foreignKey: 'commissionPlanId', targetKey: 'commissionPlanId', onDelete: 'CASCADE' })
  models.commission_commission_plan.hasMany(models.commission_commission_rule, { as: 'commissionCommissionRule', foreignKey: 'commissionPlanId', sourceKey: 'commissionPlanId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_application']
    if (target) {
      models.commission_commission_rule.belongsTo(target, { as: 'application', foreignKey: 'applicationId', targetKey: 'applicationId' })
      target.hasMany(models.commission_commission_rule, { as: 'commissionCommissionRuleByApplicationId', foreignKey: 'applicationId', sourceKey: 'applicationId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['commerce_plan']
    if (target) {
      models.commission_commission_rule.belongsTo(target, { as: 'plan', foreignKey: 'planId', targetKey: 'planId' })
      target.hasMany(models.commission_commission_rule, { as: 'commissionCommissionRuleByPlanId', foreignKey: 'planId', sourceKey: 'planId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.commission_agent_plan_assignment.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.commission_agent_plan_assignment, { as: 'commissionAgentPlanAssignmentBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  models.commission_agent_plan_assignment.belongsTo(models.commission_commission_plan, { as: 'commissionPlan', foreignKey: 'commissionPlanId', targetKey: 'commissionPlanId' })
  models.commission_commission_plan.hasMany(models.commission_agent_plan_assignment, { as: 'commissionAgentPlanAssignment', foreignKey: 'commissionPlanId', sourceKey: 'commissionPlanId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.commission_payout.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.commission_payout, { as: 'commissionPayoutBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.commission_payout.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.commission_payout, { as: 'commissionPayoutByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.commission_payout.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.commission_payout, { as: 'commissionPayoutByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['partner_sales_agent']
    if (target) {
      models.commission_commission_ledger.belongsTo(target, { as: 'salesAgent', foreignKey: 'salesAgentId', targetKey: 'salesAgentId' })
      target.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedgerBySalesAgentId', foreignKey: 'salesAgentId', sourceKey: 'salesAgentId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.commission_commission_ledger.belongsTo(target, { as: 'currency', foreignKey: 'currencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedgerByCurrencyCode', foreignKey: 'currencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.commission_commission_ledger.belongsTo(models.commission_commission_rule, { as: 'commissionRule', foreignKey: 'commissionRuleId', targetKey: 'commissionRuleId' })
  models.commission_commission_rule.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedger', foreignKey: 'commissionRuleId', sourceKey: 'commissionRuleId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['billing_invoice_line']
    if (target) {
      models.commission_commission_ledger.belongsTo(target, { as: 'invoiceLine', foreignKey: 'invoiceLineId', targetKey: 'invoiceLineId' })
      target.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedgerByInvoiceLineId', foreignKey: 'invoiceLineId', sourceKey: 'invoiceLineId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['payment_payment_allocation']
    if (target) {
      models.commission_commission_ledger.belongsTo(target, { as: 'paymentAllocation', foreignKey: 'paymentAllocationId', targetKey: 'paymentAllocationId' })
      target.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedgerByPaymentAllocationId', foreignKey: 'paymentAllocationId', sourceKey: 'paymentAllocationId' })
    }
  }
  models.commission_commission_ledger.belongsTo(models.commission_commission_ledger, { as: 'reversesEntry', foreignKey: 'reversesEntryId', targetKey: 'entryId' })
  models.commission_commission_ledger.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedger', foreignKey: 'reversesEntryId', sourceKey: 'entryId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.commission_commission_ledger.belongsTo(target, { as: 'approvedByUser', foreignKey: 'approvedByUserId', targetKey: 'appUserId' })
      target.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedgerByApprovedByUserId', foreignKey: 'approvedByUserId', sourceKey: 'appUserId' })
    }
  }
  models.commission_commission_ledger.belongsTo(models.commission_payout, { as: 'payout', foreignKey: 'payoutId', targetKey: 'payoutId' })
  models.commission_payout.hasMany(models.commission_commission_ledger, { as: 'commissionCommissionLedger', foreignKey: 'payoutId', sourceKey: 'payoutId' })
}
