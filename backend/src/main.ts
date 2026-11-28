import type { ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DbExceptionFilter } from './modules/shared/filters/db-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Take the client IP from X-Forwarded-For, but only from proxies listed here
  // (the web server, a reverse proxy). Rate limits are counted per client IP.
  app.set('trust proxy', process.env.TRUST_PROXY || 'loopback');

  // Public uploads when they are kept on local disk. `private/` is not served
  // here: it needs a signed link (see FilesController).
  if (process.env.STORAGE_DRIVER !== 's3') {
    app.useStaticAssets(
      resolve(process.env.UPLOAD_DIR || 'uploads', 'public'),
      {
        prefix: '/uploads/public/',
        setHeaders: (res: ServerResponse) =>
          res.setHeader('X-Content-Type-Options', 'nosniff'),
      },
    );
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new DbExceptionFilter());

  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim());
  app.enableCors({ origin: origins, credentials: true });

  const swagger = new DocumentBuilder()
    .setTitle('Doctor Consultation API')
    .setDescription(
      'Routes are grouped per actor: /api/admin, /api/doctor (doctor and doctor staff), /api/patient.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    'api/docs',
    app,
    SwaggerModule.createDocument(app, swagger),
    {
      swaggerOptions: { persistAuthorization: true },
    },
  );

  await app.listen(process.env.PORT ?? 3001);
}
void bootstrap();
