import type { FastifyPluginAsync } from 'fastify';
import type { EmbeddedLoginService } from '../services/embedded-login.service.js';

interface Options {
  service: EmbeddedLoginService;
  assertSameOrigin: (request: import('fastify').FastifyRequest) => void;
}

const embeddedLoginRoutes: FastifyPluginAsync<Options> = async (app, options) => {
  const { service, assertSameOrigin } = options;

  // Contract used by FastifyInteractionAuthRepository in Flutter.
  app.post('/auth/interactions', {
    config: { rateLimit: { max: 20, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as Record<string, unknown>;
    const result = await service.start({
      clientId: String(body.client_id ?? ''),
      redirectUri: String(body.redirect_uri ?? ''),
      scope: String(body.scope ?? ''),
      responseType: String(body.response_type ?? 'code') as 'code',
      state: String(body.state ?? ''),
      nonce: String(body.nonce ?? ''),
      codeChallenge: String(body.code_challenge ?? ''),
      codeChallengeMethod: String(body.code_challenge_method ?? '') as 'S256',
      tenant: body.tenant == null ? undefined : String(body.tenant),
    }, request.log);
    return reply.code(201).send({ interaction_id: result.interaction_id, expires_in: result.expiresIn });
  });

  app.post<{ Params: { interactionId: string } }>('/auth/interactions/:interactionId/credentials', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as { username?: string; password?: string };
    return service.authenticate(request.params.interactionId, body.username ?? '', body.password ?? '', request.ip, request.log);
  });

  app.post<{ Params: { interactionId: string } }>('/auth/interactions/:interactionId/mfa', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as { code?: string };
    return service.verifyMfa(request.params.interactionId, body.code ?? '', request.log);
  });

  // Backwards-compatible aliases used by the original web demo and API docs.
  app.post('/v1/embedded/login/start', {
    config: { rateLimit: { max: 20, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as Record<string, unknown>;
    const result = await service.start({
      clientId: String(body.clientId ?? ''),
      redirectUri: String(body.redirectUri ?? ''),
      scope: String(body.scope ?? ''),
      state: String(body.state ?? ''),
      nonce: String(body.nonce ?? ''),
      codeChallenge: String(body.codeChallenge ?? ''),
      codeChallengeMethod: String(body.codeChallengeMethod ?? '') as 'S256',
      tenant: body.tenantId == null ? undefined : String(body.tenantId),
    }, request.log);
    return reply.code(201).send({ transactionId: result.transactionId, expiresIn: result.expiresIn });
  });

  app.post<{ Params: { id: string } }>('/v1/embedded/login/:id/credentials', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as { username?: string; password?: string };
    const result = await service.authenticate(request.params.id, body.username ?? '', body.password ?? '', request.ip, request.log);
    return result.status === 'authorized'
      ? { status: result.status, redirectUri: result.redirect_uri }
      : result;
  });

  app.post<{ Params: { id: string } }>('/v1/embedded/login/:id/mfa', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request) => {
    assertSameOrigin(request);
    const body = (request.body ?? {}) as { code?: string };
    const result = await service.verifyMfa(request.params.id, body.code ?? '', request.log);
    return { status: result.status, redirectUri: result.redirect_uri };
  });
};

export default embeddedLoginRoutes;
