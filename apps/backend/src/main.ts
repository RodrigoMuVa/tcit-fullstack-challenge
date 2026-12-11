import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import {
  loadRootEnvironment,
  parseDatabaseUrl,
  readHttpSettings,
} from './config/environment';
import { configureHttp } from './config/http';

async function bootstrap(): Promise<void> {
  loadRootEnvironment();
  const settings = readHttpSettings(process.env);
  parseDatabaseUrl(process.env.DATABASE_URL);
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: false,
    bodyParser: false,
    logger: false,
  });

  try {
    configureHttp(app, settings);
    app.enableShutdownHooks();
    await app.listen(settings.port, settings.host);
    console.info(`Posts API listening on port ${settings.port}.`);
  } catch (error) {
    await app.close();
    throw error;
  }
}

bootstrap().catch(() => {
  console.error(
    'Backend startup failed. Check database connectivity and server configuration.',
  );
  process.exitCode = 1;
});
