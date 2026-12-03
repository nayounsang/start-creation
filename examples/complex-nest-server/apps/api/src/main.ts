import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { configureHttp } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureHttp(app);
  const config = app.get(ConfigService);
  await app.listen(
    config.get<number>('PORT', 3000),
    config.get<string>('HOST', '127.0.0.1'),
  );
}
await bootstrap();
