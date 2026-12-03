import {
  StandardSchemaValidationPipe,
  type INestApplication,
} from '@nestjs/common';
import type { CustomOrigin } from '@nestjs/common/interfaces/external/cors-options.interface.js';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';

export function configureHttp(app: INestApplication) {
  const config = app.get(ConfigService);
  const origins = new Set(config.get<string[]>('CORS_ORIGINS', []));
  const allowOrigin: CustomOrigin = (origin, callback) => {
    if (!origin || origins.has(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error('Origin is not allowed.'));
  };

  app.use(helmet());
  app.enableCors({
    origin: allowOrigin,
    credentials: false,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    maxAge: 600,
  });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
