import { Model, type InferAttributes, type InferCreationAttributes } from 'sequelize';
/** Central identity record shared by registered applications and tenants. */
export declare class AuthUser extends Model<InferAttributes<AuthUser>, InferCreationAttributes<AuthUser>> {
    userId: string;
    emailNormalized: string | null;
    emailVerifiedAt: Date | null;
    displayName: string | null;
    status: string;
}
/** Password credential belonging to a central identity. */
export declare class UserCredential extends Model<InferAttributes<UserCredential>, InferCreationAttributes<UserCredential>> {
    userId: string;
    passwordHash: string;
    passwordChangedAt: Date;
}
