import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule, isObserveConfigured, ObserveInstrument } from './app.module.js';
import { setupSwagger } from './swagger.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: isObserveConfigured ? ObserveInstrument : undefined,
  });
  setupSwagger(app);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
