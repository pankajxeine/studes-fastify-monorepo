import { DataTypes, Model, Sequelize, Optional } from 'sequelize'

export type BillingBillingAccountAttributes = {
  recordCode?: string
  billingAccountId: string | null
  accountId: string
  legalEntityId: string
  currencyCode: string
  taxJurisdictionCode?: string | null
  taxId?: string | null
  isTaxExempt?: boolean
  billToContactId?: string | null
  invoiceEmail?: string | null
  billingAddress?: unknown | null
  paymentTermsDays?: number
  autoCollect?: boolean
  dunningPolicyId?: string | null
  status?: string
  createdAt?: Date
  createdBy?: string | null
  updatedAt?: Date
  updatedBy?: string | null
}

export type BillingBillingAccountCreationAttributes = Optional<BillingBillingAccountAttributes, "recordCode" | "taxJurisdictionCode" | "taxId" | "isTaxExempt" | "billToContactId" | "invoiceEmail" | "billingAddress" | "paymentTermsDays" | "autoCollect" | "dunningPolicyId" | "status" | "createdAt" | "createdBy" | "updatedAt" | "updatedBy">

export class BillingBillingAccountEntity
  extends Model<BillingBillingAccountAttributes, BillingBillingAccountCreationAttributes>
  implements BillingBillingAccountAttributes
{
  declare recordCode: string
  declare billingAccountId: string | null
  declare accountId: string
  declare legalEntityId: string
  declare currencyCode: string
  declare taxJurisdictionCode: string | null
  declare taxId: string | null
  declare isTaxExempt: boolean
  declare billToContactId: string | null
  declare invoiceEmail: string | null
  declare billingAddress: unknown | null
  declare paymentTermsDays: number
  declare autoCollect: boolean
  declare dunningPolicyId: string | null
  declare status: string
  declare createdAt: Date
  declare createdBy: string | null
  declare updatedAt: Date
  declare updatedBy: string | null
}

export function initBillingBillingAccountEntity(sequelize: Sequelize): typeof BillingBillingAccountEntity {
  BillingBillingAccountEntity.init(
    {
      recordCode: {
        type: DataTypes.TEXT,
        field: 'record_code',
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.literal("core.fn_next_record_code_for_table ('billing_billing_account')"),
      },
      billingAccountId: {
        type: DataTypes.UUID,
        field: 'billing_account_id',
        allowNull: true,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid ()"),
      },
      accountId: {
        type: DataTypes.UUID,
        field: 'account_id',
        allowNull: false,
        references: { model: 'crm_account', key: 'account_id' },
      },
      legalEntityId: {
        type: DataTypes.UUID,
        field: 'legal_entity_id',
        allowNull: false,
        references: { model: 'org_legal_entity', key: 'legal_entity_id' },
      },
      currencyCode: {
        type: DataTypes.TEXT,
        field: 'currency_code',
        allowNull: false,
        references: { model: 'platform_currency', key: 'currency_code' },
      },
      taxJurisdictionCode: {
        type: DataTypes.TEXT,
        field: 'tax_jurisdiction_code',
        allowNull: true,
        references: { model: 'platform_tax_jurisdiction', key: 'jurisdiction_code' },
      },
      taxId: {
        type: DataTypes.STRING(40),
        field: 'tax_id',
        allowNull: true,
      },
      isTaxExempt: {
        type: DataTypes.BOOLEAN,
        field: 'is_tax_exempt',
        allowNull: false,
        defaultValue: false,
      },
      billToContactId: {
        type: DataTypes.UUID,
        field: 'bill_to_contact_id',
        allowNull: true,
        references: { model: 'crm_contact', key: 'contact_id' },
      },
      invoiceEmail: {
        type: DataTypes.TEXT,
        field: 'invoice_email',
        allowNull: true,
      },
      billingAddress: {
        type: DataTypes.JSONB,
        field: 'billing_address',
        allowNull: true,
      },
      paymentTermsDays: {
        type: DataTypes.SMALLINT,
        field: 'payment_terms_days',
        allowNull: false,
        defaultValue: 15,
      },
      autoCollect: {
        type: DataTypes.BOOLEAN,
        field: 'auto_collect',
        allowNull: false,
        defaultValue: true,
      },
      dunningPolicyId: {
        type: DataTypes.UUID,
        field: 'dunning_policy_id',
        allowNull: true,
        references: { model: 'billing_dunning_policy', key: 'dunning_policy_id' },
      },
      status: {
        type: DataTypes.STRING(8),
        field: 'status',
        allowNull: false,
        defaultValue: "active",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      createdBy: {
        type: DataTypes.UUID,
        field: 'created_by',
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updatedBy: {
        type: DataTypes.UUID,
        field: 'updated_by',
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'billing_billing_account',
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  )
  return BillingBillingAccountEntity
}
