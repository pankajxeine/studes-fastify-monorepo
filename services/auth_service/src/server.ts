import { app } from './app.js';
import { config } from './config.js';

try {
  await app.ready();
  app.log.debug({ routes: app.printRoutes() }, 'Registered HTTP routes');
  await app.listen({ host: config.HOST, port: config.PORT });
} catch (error) {
  app.log.error({ err: error }, 'Auth service failed to start');
  await app.close();
  process.exitCode = 1;
}
