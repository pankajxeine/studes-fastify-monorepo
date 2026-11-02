import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initMeteringMeterEntity } from './metering_meter/metering_meter.entity'
import { initMeteringUsageDedupEntity } from './metering_usage_dedup/metering_usage_dedup.entity'
import { initMeteringUsageEventEntity } from './metering_usage_event/metering_usage_event.entity'
import { initMeteringUsageCounterEntity } from './metering_usage_counter/metering_usage_counter.entity'
import { initMeteringQuotaAlertEntity } from './metering_quota_alert/metering_quota_alert.entity'

export type GeneratedModels = {
  metering_meter: ReturnType<typeof initMeteringMeterEntity>;
  metering_usage_dedup: ReturnType<typeof initMeteringUsageDedupEntity>;
  metering_usage_event: ReturnType<typeof initMeteringUsageEventEntity>;
  metering_usage_counter: ReturnType<typeof initMeteringUsageCounterEntity>;
  metering_quota_alert: ReturnType<typeof initMeteringQuotaAlertEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      metering_meter: initMeteringMeterEntity(sequelize),
      metering_usage_dedup: initMeteringUsageDedupEntity(sequelize),
      metering_usage_event: initMeteringUsageEventEntity(sequelize),
      metering_usage_counter: initMeteringUsageCounterEntity(sequelize),
      metering_quota_alert: initMeteringQuotaAlertEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['catalog_feature']
    if (target) {
      models.metering_meter.belongsTo(target, { as: 'feature', foreignKey: 'featureId', targetKey: 'featureId' })
      target.hasMany(models.metering_meter, { as: 'meteringMeterByFeatureId', foreignKey: 'featureId', sourceKey: 'featureId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.metering_usage_event.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId' })
      target.hasMany(models.metering_usage_event, { as: 'meteringUsageEventByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId' })
    }
  }
  models.metering_usage_event.belongsTo(models.metering_meter, { as: 'meter', foreignKey: 'meterId', targetKey: 'meterId' })
  models.metering_meter.hasMany(models.metering_usage_event, { as: 'meteringUsageEvent', foreignKey: 'meterId', sourceKey: 'meterId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.metering_usage_counter.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
      target.hasMany(models.metering_usage_counter, { as: 'meteringUsageCounterByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
    }
  }
  models.metering_usage_counter.belongsTo(models.metering_meter, { as: 'meter', foreignKey: 'meterId', targetKey: 'meterId' })
  models.metering_meter.hasMany(models.metering_usage_counter, { as: 'meteringUsageCounter', foreignKey: 'meterId', sourceKey: 'meterId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['tenancy_tenant_application']
    if (target) {
      models.metering_quota_alert.belongsTo(target, { as: 'tenantApplication', foreignKey: 'tenantApplicationId', targetKey: 'tenantApplicationId', onDelete: 'CASCADE' })
      target.hasMany(models.metering_quota_alert, { as: 'meteringQuotaAlertByTenantApplicationId', foreignKey: 'tenantApplicationId', sourceKey: 'tenantApplicationId', onDelete: 'CASCADE' })
    }
  }
  models.metering_quota_alert.belongsTo(models.metering_meter, { as: 'meter', foreignKey: 'meterId', targetKey: 'meterId' })
  models.metering_meter.hasMany(models.metering_quota_alert, { as: 'meteringQuotaAlert', foreignKey: 'meterId', sourceKey: 'meterId' })
}
