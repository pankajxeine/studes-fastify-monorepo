import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type OnboardingChecklistItemAttributes = {
  recordCode?: string
  checklistItemId: string | null
  requestId: string
  itemCode: string
  title: string
  isMandatory?: boolean
  status?: string
  completedByUserId?: string | null
  completedAt?: Date | null
  note?: string | null
}

export type OnboardingChecklistItemCreationAttributes = Optional<OnboardingChecklistItemAttributes, "recordCode" | "isMandatory" | "status" | "completedByUserId" | "completedAt" | "note">

export class OnboardingChecklistItemEntity
  extends Model<OnboardingChecklistItemAttributes, OnboardingChecklistItemCreationAttributes>
  implements OnboardingChecklistItemAttributes
{
  declare recordCode: string
  declare checklistItemId: string | null
  declare requestId: string
  declare itemCode: string
  declare title: string
  declare isMandatory: boolean
  declare status: string
  declare completedByUserId: string | null
  declare completedAt: Date | null
  declare note: string | null
}

export function initOnboardingChecklistItemEntity(sequelize: Sequelize): typeof OnboardingChecklistItemEntity {
  OnboardingChecklistItemEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('onboarding_checklist_item')"),
      },
      checklistItemId: {
        type: DataTypes.UUID,
        field: 'checklist_item_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      requestId: {
        type: DataTypes.UUID,
        field: 'request_id',
        allowNull: false,
        references: { model: 'onboarding_onboarding_request', key: 'request_id' },
        onDelete: 'CASCADE',
      },
      itemCode: {
        type: DataTypes.TEXT,
        field: 'item_code',
        allowNull: false,
      },
      title: {
        type: DataTypes.TEXT,
        field: 'title',
        allowNull: false,
      },
      isMandatory: {
        type: DataTypes.BOOLEAN,
        field: 'is_mandatory',
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: DataTypes.STRING(8),
        field: 'status',
        allowNull: false,
        defaultValue: "pending",
      },
      completedByUserId: {
        type: DataTypes.UUID,
        field: 'completed_by_user_id',
        allowNull: true,
        references: { model: 'iam_app_user', key: 'app_user_id' },
      },
      completedAt: {
        type: DataTypes.DATE,
        field: 'completed_at',
        allowNull: true,
      },
      note: {
        type: DataTypes.TEXT,
        field: 'note',
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'onboarding_checklist_item',
      timestamps: false,
      underscored: true,
      freezeTableName: true,
      indexes: [
      { unique: true, fields: ['request_id', 'item_code'] }
      ]
    }
  )
  return OnboardingChecklistItemEntity
}
