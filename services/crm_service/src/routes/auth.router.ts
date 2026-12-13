import type { FastifyPluginAsync } from 'fastify'
import { AdminAuthService } from '../services/auth/AdminAuthService'
import { loginWithCentralAuth } from '../services/auth/central-auth'

const AuthRoutes: FastifyPluginAsync = async (app) => {
  const adminAuth = new AdminAuthService()

  app.post('/auth/admin/login', {
    config: { isPublic: true }
  }, async (request, reply) => {
    const body = request.body as { email?: string; username?: string; password?: string }
    const result = await loginWithCentralAuth(app, request, {
      email: body.email ?? body.username ?? '',
      password: body.password ?? ''
    })
    return reply.send(result)
  })
  app.post('/auth/admin/refresh', {
    config: { isPublic: true }
  }, async (request, reply) => {
    adminAuth.assertBrowserOrigin(app, request)
    const result = await adminAuth.refresh(app, request)
    adminAuth.setRefreshCookie(app, reply, result.refreshToken)
    return reply.send({ accessToken: result.accessToken, expiresIn: result.expiresIn })
  })
  app.post('/auth/admin/logout', {
    config: { isPublic: true }
  }, async (request, reply) => {
    adminAuth.assertBrowserOrigin(app, request)
    const bearer = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (bearer) {
      try { request.user = app.jwt.verify(bearer) as any } catch { /* cookie hash still permits logout */ }
    }
    await adminAuth.logout(app, request)
    adminAuth.clearRefreshCookie(app, reply)
    return reply.code(204).send()
  })
}

export default AuthRoutes
