import { join } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Carrega variáveis do .env da raiz do projeto (dotenv funciona em ESM com import dinâmico)
if (!process.env.DATABASE_URL) {
  try {
    const { config } = await import('dotenv');
    config({ path: join(__dirname, '../../../.env'), override: true });
  } catch {
    // Ignora se dotenv não estiver disponível
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
