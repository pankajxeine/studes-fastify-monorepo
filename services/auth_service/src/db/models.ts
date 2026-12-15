import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize';
import sequelize from './sequelize.js';

/** Central identity record shared by registered applications and tenants. */
export class AuthUser extends Model<InferAttributes<AuthUser>, InferCreationAttributes<AuthUser>> {
  declare userId: string;
  declare emailNormalized: string | null;
  declare emailVerifiedAt: Date | null;
  declare displayName: string | null;
  declare status: string;
}

AuthUser.init({
  userId: { type: DataTypes.UUID, field: 'user_id', primaryKey: true },
  emailNormalized: { type: DataTypes.STRING(320), field: 'email_normalized' },
  emailVerifiedAt: { type: DataTypes.DATE, field: 'email_verified_at' },
  displayName: { type: DataTypes.STRING(160), field: 'display_name' },
  status: { type: DataTypes.STRING(20), allowNull: false }
}, { sequelize, schema: 'auth_iam', tableName: 'users', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

/** Password credential belonging to a central identity. */
export class UserCredential extends Model<InferAttributes<UserCredential>, InferCreationAttributes<UserCredential>> {
  declare userId: string;
  declare passwordHash: string;
  declare passwordChangedAt: Date;
}

UserCredential.init({
  userId: { type: DataTypes.UUID, field: 'user_id', primaryKey: true },
  passwordHash: { type: DataTypes.TEXT, field: 'password_hash', allowNull: false },
  passwordChangedAt: { type: DataTypes.DATE, field: 'password_changed_at', allowNull: false }
}, { sequelize, schema: 'auth_iam', tableName: 'user_credentials', timestamps: false });

AuthUser.hasOne(UserCredential, { foreignKey: 'userId', as: 'credential' });
UserCredential.belongsTo(AuthUser, { foreignKey: 'userId', as: 'user' });

/** TOTP factor for a global identity. Secret material is always encrypted at rest. */
export class MfaFactor extends Model<InferAttributes<MfaFactor>, InferCreationAttributes<MfaFactor>> {
  declare factorId: CreationOptional<string>;
  declare userId: string;
  declare factorType: string;
  declare secretCiphertext: string;
  declare verifiedAt: Date | null;
  declare createdAt: Date;
}

MfaFactor.init({
  factorId: { type: DataTypes.UUID, field: 'factor_id', primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  userId: { type: DataTypes.UUID, field: 'user_id', allowNull: false },
  factorType: { type: DataTypes.STRING(20), field: 'factor_type', allowNull: false },
  secretCiphertext: { type: DataTypes.TEXT, field: 'secret_ciphertext', allowNull: false },
  verifiedAt: { type: DataTypes.DATE, field: 'verified_at', allowNull: true },
  createdAt: { type: DataTypes.DATE, field: 'created_at', allowNull: false, defaultValue: DataTypes.NOW },
}, { sequelize, schema: 'auth_iam', tableName: 'mfa_factors', timestamps: false });

/** Audit row for successful and failed password authentication attempts. */
export class LoginAttempt extends Model<InferAttributes<LoginAttempt>, InferCreationAttributes<LoginAttempt>> {
  declare attemptId: CreationOptional<number>;
  declare emailNormalized: string | null;
  declare sourceIp: string | null;
  declare succeeded: boolean;
  declare createdAt: Date;
}

LoginAttempt.init({
  attemptId: { type: DataTypes.BIGINT, field: 'attempt_id', primaryKey: true, autoIncrement: true },
  emailNormalized: { type: DataTypes.STRING(320), field: 'email_normalized', allowNull: true },
  sourceIp: { type: DataTypes.INET, field: 'source_ip', allowNull: true },
  succeeded: { type: DataTypes.BOOLEAN, allowNull: false },
  createdAt: { type: DataTypes.DATE, field: 'created_at', allowNull: false, defaultValue: DataTypes.NOW },
}, { sequelize, schema: 'auth_iam', tableName: 'login_attempts', timestamps: false });

AuthUser.hasMany(MfaFactor, { foreignKey: 'userId', as: 'mfaFactors' });
MfaFactor.belongsTo(AuthUser, { foreignKey: 'userId', as: 'user' });
