import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3000);
  const production = config.get<string>('NODE_ENV') === 'production';

  if (production && (!config.get('AUTH_PASSWORD') || !config.get('AUTH_SECRET'))) {
    throw new Error('AUTH_PASSWORD and AUTH_SECRET are required in production');
  }

  configureApp(app);

  await app.listen(port, '0.0.0.0');
  Logger.log(`🚀 API running on http://localhost:${port}/api`, 'Bootstrap');
  if (!production) {
    Logger.log(`📖 Swagger: http://localhost:${port}/api/docs`, 'Bootstrap');
  }
}

bootstrap();
