import type { Model, ModelStatic, Sequelize } from 'sequelize'
import { initOrgLegalEntityEntity } from './org_legal_entity/org_legal_entity.entity'
import { initOrgTerritoryEntity } from './org_territory/org_territory.entity'
import { initOrgBranchEntity } from './org_branch/org_branch.entity'
import { initOrgTeamEntity } from './org_team/org_team.entity'
import { initOrgTeamMemberEntity } from './org_team_member/org_team_member.entity'

export type GeneratedModels = {
  org_legal_entity: ReturnType<typeof initOrgLegalEntityEntity>;
  org_territory: ReturnType<typeof initOrgTerritoryEntity>;
  org_branch: ReturnType<typeof initOrgBranchEntity>;
  org_team: ReturnType<typeof initOrgTeamEntity>;
  org_team_member: ReturnType<typeof initOrgTeamMemberEntity>;
}

export function createGeneratedModels(sequelize: Sequelize): GeneratedModels {
  const models: GeneratedModels = {
      org_legal_entity: initOrgLegalEntityEntity(sequelize),
      org_territory: initOrgTerritoryEntity(sequelize),
      org_branch: initOrgBranchEntity(sequelize),
      org_team: initOrgTeamEntity(sequelize),
      org_team_member: initOrgTeamMemberEntity(sequelize)
  }
  return models
}

export function associateGeneratedModels(models: GeneratedModels, allModels: object = models): void {
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.org_legal_entity.belongsTo(target, { as: 'country', foreignKey: 'countryCode', targetKey: 'countryCode' })
      target.hasMany(models.org_legal_entity, { as: 'orgLegalEntityByCountryCode', foreignKey: 'countryCode', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_currency']
    if (target) {
      models.org_legal_entity.belongsTo(target, { as: 'functionalCurrency', foreignKey: 'functionalCurrencyCode', targetKey: 'currencyCode' })
      target.hasMany(models.org_legal_entity, { as: 'orgLegalEntityByFunctionalCurrencyCode', foreignKey: 'functionalCurrencyCode', sourceKey: 'currencyCode' })
    }
  }
  models.org_territory.belongsTo(models.org_territory, { as: 'parentTerritory', foreignKey: 'parentTerritoryId', targetKey: 'territoryId' })
  models.org_territory.hasMany(models.org_territory, { as: 'orgTerritory', foreignKey: 'parentTerritoryId', sourceKey: 'territoryId' })
  models.org_branch.belongsTo(models.org_legal_entity, { as: 'legalEntity', foreignKey: 'legalEntityId', targetKey: 'legalEntityId' })
  models.org_legal_entity.hasMany(models.org_branch, { as: 'orgBranch', foreignKey: 'legalEntityId', sourceKey: 'legalEntityId' })
  models.org_branch.belongsTo(models.org_territory, { as: 'territory', foreignKey: 'territoryId', targetKey: 'territoryId' })
  models.org_territory.hasMany(models.org_branch, { as: 'orgBranch', foreignKey: 'territoryId', sourceKey: 'territoryId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_country']
    if (target) {
      models.org_branch.belongsTo(target, { as: 'country', foreignKey: 'countryCode', targetKey: 'countryCode' })
      target.hasMany(models.org_branch, { as: 'orgBranchByCountryCode', foreignKey: 'countryCode', sourceKey: 'countryCode' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['platform_calendar']
    if (target) {
      models.org_branch.belongsTo(target, { as: 'calendar', foreignKey: 'calendarId', targetKey: 'calendarId' })
      target.hasMany(models.org_branch, { as: 'orgBranchByCalendarId', foreignKey: 'calendarId', sourceKey: 'calendarId' })
    }
  }
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.org_branch.belongsTo(target, { as: 'managerUser', foreignKey: 'managerUserId', targetKey: 'appUserId' })
      target.hasMany(models.org_branch, { as: 'orgBranchByManagerUserId', foreignKey: 'managerUserId', sourceKey: 'appUserId' })
    }
  }
  models.org_team.belongsTo(models.org_branch, { as: 'branch', foreignKey: 'branchId', targetKey: 'branchId' })
  models.org_branch.hasMany(models.org_team, { as: 'orgTeam', foreignKey: 'branchId', sourceKey: 'branchId' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.org_team.belongsTo(target, { as: 'leadUser', foreignKey: 'leadUserId', targetKey: 'appUserId' })
      target.hasMany(models.org_team, { as: 'orgTeamByLeadUserId', foreignKey: 'leadUserId', sourceKey: 'appUserId' })
    }
  }
  models.org_team_member.belongsTo(models.org_team, { as: 'team', foreignKey: 'teamId', targetKey: 'teamId', onDelete: 'CASCADE' })
  models.org_team.hasMany(models.org_team_member, { as: 'orgTeamMember', foreignKey: 'teamId', sourceKey: 'teamId', onDelete: 'CASCADE' })
  {
    const target = (allModels as Record<string, ModelStatic<Model> | undefined>)['iam_app_user']
    if (target) {
      models.org_team_member.belongsTo(target, { as: 'appUser', foreignKey: 'appUserId', targetKey: 'appUserId' })
      target.hasMany(models.org_team_member, { as: 'orgTeamMemberByAppUserId', foreignKey: 'appUserId', sourceKey: 'appUserId' })
    }
  }
}
