import { DataTypes, Model } from 'sequelize';
import sequelize from './sequelize.js';
/** Central identity record shared by registered applications and tenants. */
export class AuthUser extends Model {
}
AuthUser.init({
    userId: { type: DataTypes.UUID, field: 'user_id', primaryKey: true },
    emailNormalized: { type: DataTypes.STRING(320), field: 'email_normalized' },
    emailVerifiedAt: { type: DataTypes.DATE, field: 'email_verified_at' },
    displayName: { type: DataTypes.STRING(160), field: 'display_name' },
    status: { type: DataTypes.STRING(20), allowNull: false }
}, { sequelize, schema: 'auth_iam', tableName: 'users', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });
/** Password credential belonging to a central identity. */
export class UserCredential extends Model {
}
UserCredential.init({
    userId: { type: DataTypes.UUID, field: 'user_id', primaryKey: true },
    passwordHash: { type: DataTypes.TEXT, field: 'password_hash', allowNull: false },
    passwordChangedAt: { type: DataTypes.DATE, field: 'password_changed_at', allowNull: false }
}, { sequelize, schema: 'auth_iam', tableName: 'user_credentials', timestamps: false });
AuthUser.hasOne(UserCredential, { foreignKey: 'userId', as: 'credential' });
UserCredential.belongsTo(AuthUser, { foreignKey: 'userId', as: 'user' });
