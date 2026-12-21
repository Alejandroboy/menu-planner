import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { loadApiEnv } from './load-env';

export async function createTestApp(): Promise<INestApplication> {
  loadApiEnv();
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  configureApp(app, { swagger: false });
  await app.init();
  return app;
}
