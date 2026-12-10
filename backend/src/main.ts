import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { isPublicKey } from './modules/shared/upload/upload-folders';
import { DbExceptionFilter } from './modules/shared/filters/db-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Browsers are told not to sniff types, frame the API or guess a protocol.
  // Pictures are loaded from another origin (the web app), so they stay open
  // to it. The documentation page needs inline scripts, so it has no CSP.
  const docs =
    process.env.NODE_ENV !== 'production' ||
    process.env.SWAGGER_ENABLED === 'true';
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: docs ? false : undefined,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Take the client IP from X-Forwarded-For, but only from proxies listed here
  // (the web server, a reverse proxy). Rate limits are counted per client IP.
  app.set('trust proxy', process.env.TRUST_PROXY || 'loopback');

  // Public folders when files are kept on local disk, at /uploads/<folder>/<file>.
  // Private folders are not served here: they need a signed link (FilesController).
  if ((process.env.STORAGE ?? process.env.STORAGE_DRIVER) !== 's3') {
    const root = resolve(process.env.UPLOAD_DIR || 'uploads');
    app.use('/uploads', (req: Request, res: Response, next: NextFunction) => {
      const key = decodeURIComponent(req.path).replace(/^\/+/, '');
      if (req.method !== 'GET' || !isPublicKey(key)) return next();
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(resolve(root, key), (error) => error && next());
    });
  }

  // The media service signs its webhook calls over the exact bytes it sends,
  // so this route keeps the body raw instead of parsing it.
  app.use('/api/call/webhook', express.raw({ type: () => true, limit: '1mb' }));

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

  if (docs) {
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
  }

  await app.listen(process.env.PORT ?? 3001);
}
void bootstrap();
