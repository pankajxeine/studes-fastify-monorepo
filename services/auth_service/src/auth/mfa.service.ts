import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { query } from '../db/pool.js';
import { decrypt, encrypt } from '../security/crypto.js';

export class MfaService {
  async beginTotp(userId: string, email: string) {
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(email, 'SaaS Identity', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauth);
    await query(`
      INSERT INTO auth_iam.mfa_factors(user_id,factor_type,secret_ciphertext,verified_at)
      VALUES($1,'totp',$2,NULL)
    `, [userId, encrypt(secret)]);
    return { secret, otpauth, qrDataUrl };
  }

  async verifyTotp(userId: string, token: string) {
    const result = await query<{factor_id:string;secret_ciphertext:string}>(
      `SELECT factor_id,secret_ciphertext FROM auth_iam.mfa_factors
       WHERE user_id=$1 AND factor_type='totp' AND verified_at IS NULL
       ORDER BY created_at DESC LIMIT 1`, [userId]
    );
    const factor = result.rows[0];
    if (!factor || !authenticator.verify({ token, secret: decrypt(factor.secret_ciphertext) })) {
      throw Object.assign(new Error('Invalid MFA code'),{statusCode:401});
    }
    await query(`UPDATE auth_iam.mfa_factors SET verified_at=now() WHERE factor_id=$1`, [factor.factor_id]);
  }

  async isRequired(userId: string) {
    const r = await query(`SELECT 1 FROM auth_iam.mfa_factors WHERE user_id=$1 AND verified_at IS NOT NULL LIMIT 1`, [userId]);
    return r.rowCount > 0;
  }

  async verifyLogin(userId: string, token: string) {
    const r = await query<{secret_ciphertext:string}>(
      `SELECT secret_ciphertext FROM auth_iam.mfa_factors
       WHERE user_id=$1 AND factor_type='totp' AND verified_at IS NOT NULL LIMIT 1`, [userId]
    );
    const row = r.rows[0];
    if (!row || !authenticator.verify({ token, secret: decrypt(row.secret_ciphertext) })) throw Object.assign(new Error('Invalid MFA code'),{statusCode:401});
  }
}
