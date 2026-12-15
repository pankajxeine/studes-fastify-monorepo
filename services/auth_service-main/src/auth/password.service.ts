import argon2 from 'argon2';
import { AuthUser, LoginAttempt, UserCredential } from '../db/models.js';

export class PasswordService {
  async verify(email: string, password: string, ip: string) {
    const normalized = email.trim().toLowerCase();
    // Credentials are loaded through Sequelize models so all login paths use
    // the same central auth_iam schema and connection configuration.
    const user = await AuthUser.findOne({
      where: { emailNormalized: normalized },
      include: [{ model: UserCredential, as: 'credential', required: true }]
    });
    const credential = user?.get('credential') as UserCredential | undefined;
    const ok = !!user && user.status === 'active' && !!credential && await argon2.verify(credential.passwordHash, password).catch(() => false);
    await LoginAttempt.create({ emailNormalized: normalized, sourceIp: ip, succeeded: ok, createdAt: new Date() });
    if (!ok) throw Object.assign(new Error('Invalid email or password'),{statusCode:401});
    return { userId: user!.userId };
  }

  async setPassword(userId: string, password: string) {
    if (password.length < 12) throw new Error('Password must contain at least 12 characters');
    const hash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    await UserCredential.upsert({ userId, passwordHash: hash, passwordChangedAt: new Date() });
  }
}
