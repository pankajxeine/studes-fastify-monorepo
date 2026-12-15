import { generateKeyPair, exportJWK } from 'jose';
import { randomUUID } from 'node:crypto';
import { closeDatabase, query } from '../db/database.js';

const active = await query(`SELECT key_id FROM auth_iam.signing_keys WHERE active=true LIMIT 1`);
if (active.rowCount && process.env.ROTATE_SIGNING_KEY !== 'true') {
  console.log(`Active signing key ${active.rows[0]!.key_id} already exists; skipping. Set ROTATE_SIGNING_KEY=true for an intentional rotation.`);
  await closeDatabase();
  process.exit(0);
}
const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true });
const publicJwk = await exportJWK(publicKey);
const privateJwk = await exportJWK(privateKey);
const kid = randomUUID();
publicJwk.kid = kid; publicJwk.use = 'sig'; publicJwk.alg = 'RS256';
privateJwk.kid = kid; privateJwk.use = 'sig'; privateJwk.alg = 'RS256';

try {
  await query('UPDATE auth_iam.signing_keys SET active=false WHERE active=true');
  await query(
    `INSERT INTO auth_iam.signing_keys(key_id,alg,private_jwk,public_jwk,active)
     VALUES($1,'RS256',$2,$3,true)`,
    [kid, JSON.stringify(privateJwk), JSON.stringify(publicJwk)]
  );
  console.log(`Created active RS256 signing key ${kid}. Protect database backups and restrict table access.`);
} finally {
  await closeDatabase();
}
