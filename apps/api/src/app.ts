import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { env, isProduction } from './config/env';
import { errorHandler, notFoundHandler } from './http/errors';
import { requestId } from './middleware/request-id';
import { apiRouter } from './routes';
import { logger } from './lib/logger';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(requestId);
  app.use(
    pinoHttp({
      logger,
      autoLogging: true,
      customProps: (req) => ({ requestId: req.requestId })
    })
  );
  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.redirect('/api/v1/health');
  });

  app.use('/api/v1', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  if (!isProduction) {
    logger.info({ origin: env.WEB_ORIGIN }, 'CORS configured for development');
  }

  return app;
}
