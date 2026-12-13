import argon2 from 'argon2';
import { query } from '../db/pool.js';
import { AuthUser, UserCredential } from '../db/models.js';
export class PasswordService {
    async verify(email, password, ip) {
        const normalized = email.trim().toLowerCase();
        // Credentials are loaded through Sequelize models so all login paths use
        // the same central auth_iam schema and connection configuration.
        const user = await AuthUser.findOne({
            where: { emailNormalized: normalized },
            include: [{ model: UserCredential, as: 'credential', required: true }]
        });
        const credential = user?.get('credential');
        const ok = !!user && user.status === 'active' && !!credential && await argon2.verify(credential.passwordHash, password).catch(() => false);
        await query(`INSERT INTO auth_iam.login_attempts(email_normalized,source_ip,succeeded) VALUES($1,$2,$3)`, [normalized, ip, ok]);
        if (!ok)
            throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
        return { userId: user.userId };
    }
    async setPassword(userId, password) {
        if (password.length < 12)
            throw new Error('Password must contain at least 12 characters');
        const hash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
        await query(`
      INSERT INTO auth_iam.user_credentials(user_id,password_hash)
      VALUES($1,$2)
      ON CONFLICT(user_id) DO UPDATE SET password_hash=EXCLUDED.password_hash,password_changed_at=now()
    `, [userId, hash]);
    }
}
