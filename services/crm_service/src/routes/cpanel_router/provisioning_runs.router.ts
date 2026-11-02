import type { FastifyPluginAsync } from 'fastify'
import { ProvisioningRunsService } from '../../services/cpanel_router/provisioning_runs/ProvisioningRunsService'

const ProvisioningRunsRoutes: FastifyPluginAsync = async (app) => {
  const controller = new ProvisioningRunsService()

  app.get('/provisioning_runs', { config: {"adminPermission":"cpanel_router.provisioning_runs.read"} }, async (request, reply) => {
    const result = await controller.listProvisioningRuns(app, request)
    return reply.send(result)
  })
  app.post('/provisioning_runs', { config: {"adminPermission":"cpanel_router.provisioning_runs.create"} }, async (request, reply) => {
    const result = await controller.createProvisioningRuns(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/provisioning_runs/:provisioning_run_id', { config: {"adminPermission":"cpanel_router.provisioning_runs.read"} }, async (request, reply) => {
    const result = await controller.getProvisioningRunsById(app, request)
    return reply.send(result)
  })
  app.put('/provisioning_runs/:provisioning_run_id', { config: {"adminPermission":"cpanel_router.provisioning_runs.update"} }, async (request, reply) => {
    const result = await controller.updateProvisioningRuns(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/provisioning_runs/:provisioning_run_id', { config: {"adminPermission":"cpanel_router.provisioning_runs.delete"} }, async (request, reply) => {
    const result = await controller.deleteProvisioningRuns(app, request)
    return reply.send(result)
  })
}

export default ProvisioningRunsRoutes
