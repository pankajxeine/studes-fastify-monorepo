import { Op } from 'sequelize';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { MfaFactor } from '../db/models.js';
import { decrypt, encrypt } from '../security/crypto.js';

export class MfaService {
  async beginTotp(userId: string, email: string) {
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(email, 'SaaS Identity', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauth);
    await MfaFactor.create({
      userId,
      factorType: 'totp',
      secretCiphertext: encrypt(secret),
      verifiedAt: null,
      createdAt: new Date(),
    });
    return { secret, otpauth, qrDataUrl };
  }

  async verifyTotp(userId: string, token: string) {
    const factor = await MfaFactor.findOne({
      where: { userId, factorType: 'totp', verifiedAt: null },
      order: [['createdAt', 'DESC']],
    });
    if (!factor || !authenticator.verify({ token, secret: decrypt(factor.secretCiphertext) })) {
      throw Object.assign(new Error('Invalid MFA code'), { statusCode: 401 });
    }
    await factor.update({ verifiedAt: new Date() });
  }

  async isRequired(userId: string) {
    return (await MfaFactor.count({
      where: { userId, factorType: 'totp', verifiedAt: { [Op.ne]: null } },
    })) > 0;
  }

  async verifyLogin(userId: string, token: string) {
    const factor = await MfaFactor.findOne({
      where: { userId, factorType: 'totp', verifiedAt: { [Op.ne]: null } },
      order: [['createdAt', 'DESC']],
    });
    if (!factor || !authenticator.verify({ token, secret: decrypt(factor.secretCiphertext) })) {
      throw Object.assign(new Error('Invalid MFA code'), { statusCode: 401 });
    }
  }
}
