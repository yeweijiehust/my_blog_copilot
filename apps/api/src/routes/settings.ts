import { FastifyPluginAsync } from 'fastify';
import * as settingsService from '../services/settingsService.js';

const settingsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return settingsService.getSettings();
  });

  app.put(
    '/',
    {
      onRequest: [app.authenticate]
    },
    async (request) => settingsService.updateSettings(request.body)
  );
};

export default settingsRoutes;
