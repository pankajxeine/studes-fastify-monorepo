import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';
import { config } from '../config.js';

const issuer = config.AUTH_ISSUER;
const jwks = createRemoteJWKSet(new URL(`${issuer.replace(/\/$/, '')}/jwks`));

export interface AuthPrincipal {
  userId: string;
  clientId: string;
  applicationId?: string;
  tenantId?: string;
  membershipId?: string;
  email?: string;
  name?: string;
  applicationCode?: string;
  applicationName?: string;
  tenantCode?: string;
  tenantSlug?: string;
  tenantName?: string;
  scopes: string[];
  claims: JWTPayload;
}

export async function verifyAccessToken(authorization?: string): Promise<AuthPrincipal> {
  if (!authorization?.startsWith('Bearer ')) throw Object.assign(new Error('Missing bearer token'),{statusCode:401});
  const token = authorization.slice(7);
  let verified: Awaited<ReturnType<typeof jwtVerify>>;
  try {
    verified = await jwtVerify(token, jwks, {
      issuer,
      algorithms: ['RS256'],
      clockTolerance: 5,
    });
  } catch {
    throw Object.assign(new Error('Invalid or expired access token'),{statusCode:401});
  }
  const { payload, protectedHeader } = verified;
  // Reject ID Tokens and arbitrary JWTs from the same issuer at API boundaries.
  if (protectedHeader.typ !== 'at+jwt') throw Object.assign(new Error('Bearer token is not an OAuth access token'),{statusCode:401});
  if (typeof payload.sub !== 'string') throw Object.assign(new Error('Token subject missing'),{statusCode:401});
  const azp = typeof payload.client_id === 'string' ? payload.client_id : '';
  if (!azp) throw Object.assign(new Error('Access token client_id missing'),{statusCode:401});
  const scope = typeof payload.scope === 'string' ? payload.scope : '';
  const applicationId = typeof payload.application_id === 'string'
    ? payload.application_id
    : typeof payload.app_id === 'string' ? payload.app_id : undefined;
  const tenantId = typeof payload.tenant_id === 'string' ? payload.tenant_id : undefined;
  const membershipId = typeof payload.membership_id === 'string' ? payload.membership_id : undefined;
  if (tenantId && (!applicationId || !membershipId)) {
    throw Object.assign(new Error('Tenant-bound access token is missing application or membership context'), { statusCode: 401 });
  }
  return {
    userId: payload.sub,
    clientId: azp,
    applicationId,
    tenantId,
    membershipId,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    name: typeof payload.name === 'string' ? payload.name : undefined,
    applicationCode: typeof payload.application_code === 'string' ? payload.application_code : undefined,
    applicationName: typeof payload.application_name === 'string' ? payload.application_name : undefined,
    tenantCode: typeof payload.tenant_code === 'string' ? payload.tenant_code : undefined,
    tenantSlug: typeof payload.tenant_slug === 'string' ? payload.tenant_slug : undefined,
    tenantName: typeof payload.tenant_name === 'string' ? payload.tenant_name : undefined,
    scopes: scope.split(/\s+/).filter(Boolean),
    claims: payload
  };
}
