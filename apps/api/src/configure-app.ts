import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import {
  PrismaExceptionFilter,
  PrismaValidationExceptionFilter,
} from '@/prisma/prisma-exception.filter';

export function configureApp(app: INestApplication, options: { swagger?: boolean } = {}) {
  const config = app.get(ConfigService);
  const production = config.get<string>('NODE_ENV') === 'production';
  const swagger = options.swagger ?? !production;

  if (production) {
    (app as NestExpressApplication).set('trust proxy', 1);
  }

  app.setGlobalPrefix('api');
  (app as NestExpressApplication).useBodyParser('json', { limit: '5mb' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter(), new PrismaValidationExceptionFilter());
  app.enableCors({
    origin: config.get('CORS_ORIGIN', 'http://localhost:5173'),
    credentials: true,
  });

  if (swagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Menu Planner API')
      .setDescription('API для планирования меню и подсчёта продуктов')
      .setVersion('1.0')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }
}
