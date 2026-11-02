import type { FastifyPluginAsync } from 'fastify'
import { MasterPasswordsService } from '../../services/cpanel_router/master_passwords/MasterPasswordsService'

const MasterPasswordsRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MasterPasswordsService()

  app.get('/master_passwords', { config: {"adminPermission":"cpanel_router.master_passwords.read"} }, async (request, reply) => {
    const result = await controller.listMasterPasswords(app, request)
    return reply.send(result)
  })
  app.post('/master_passwords', { config: {"adminPermission":"cpanel_router.master_passwords.create"} }, async (request, reply) => {
    const result = await controller.createMasterPasswords(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/master_passwords/:master_password_id', { config: {"adminPermission":"cpanel_router.master_passwords.read"} }, async (request, reply) => {
    const result = await controller.getMasterPasswordsById(app, request)
    return reply.send(result)
  })
  app.put('/master_passwords/:master_password_id', { config: {"adminPermission":"cpanel_router.master_passwords.update"} }, async (request, reply) => {
    const result = await controller.updateMasterPasswords(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/master_passwords/:master_password_id', { config: {"adminPermission":"cpanel_router.master_passwords.delete"} }, async (request, reply) => {
    const result = await controller.deleteMasterPasswords(app, request)
    return reply.send(result)
  })
}

export default MasterPasswordsRoutes
