import type { FastifyPluginAsync } from 'fastify'
import { MetadataService } from '../../services/metadata/MetadataService'

const MetadataRoutes: FastifyPluginAsync = async (app) => {
  const controller = new MetadataService()

  app.get('/metadata/bootstrap', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.getMetadataBootstrap(app, request)
    return reply.send(result)
  })
  app.get('/metadata/version', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.getMetadataVersion(app, request)
    return reply.send(result)
  })
  app.get('/metadata/modules', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.listModules(app, request)
    return reply.send(result)
  })
  app.post('/metadata/modules', { config: {"adminPermission":"metadata.metadata.create"} }, async (request, reply) => {
    const result = await controller.createModule(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/metadata/modules/:moduleCode', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.getModuleSchema(app, request)
    return reply.send(result)
  })
  app.put('/metadata/modules/:moduleCode', { config: {"adminPermission":"metadata.metadata.update"} }, async (request, reply) => {
    const result = await controller.updateModuleSchema(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/metadata/modules/:moduleCode', { config: {"adminPermission":"metadata.metadata.delete"} }, async (request, reply) => {
    const result = await controller.deleteModule(app, request)
    return reply.send(result)
  })
  app.post('/metadata/modules/:moduleCode/publish', { config: {"adminPermission":"metadata.metadata.create"} }, async (request, reply) => {
    const result = await controller.publishModuleVersion(app, request)
    return reply.send(result)
  })
  app.get('/metadata/modules/:moduleCode/versions', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.listModuleVersions(app, request)
    return reply.send(result)
  })
  app.get('/metadata/modules/:moduleCode/versions/:versionNo', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.getModuleVersion(app, request)
    return reply.send(result)
  })
  app.post('/metadata/import/table', { config: {"adminPermission":"metadata.metadata.create"} }, async (request, reply) => {
    const result = await controller.importTable(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/metadata/lovs', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.listLovs(app, request)
    return reply.send(result)
  })
  app.post('/metadata/lovs', { config: {"adminPermission":"metadata.metadata.create"} }, async (request, reply) => {
    const result = await controller.createLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.get('/metadata/lovs/:lovId', { config: {"adminPermission":"metadata.metadata.read"} }, async (request, reply) => {
    const result = await controller.getLov(app, request)
    return reply.send(result)
  })
  app.put('/metadata/lovs/:lovId', { config: {"adminPermission":"metadata.metadata.update"} }, async (request, reply) => {
    const result = await controller.updateLov(app, request.body as any, request)
    return reply.send(result)
  })
  app.delete('/metadata/lovs/:lovId', { config: {"adminPermission":"metadata.metadata.delete"} }, async (request, reply) => {
    const result = await controller.deleteLov(app, request)
    return reply.send(result)
  })
}

export default MetadataRoutes
