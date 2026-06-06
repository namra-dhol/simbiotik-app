import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Ensure database connection is ready
  let dbReady = false;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      const dataSource = app.get(DataSource);
      if (dataSource && dataSource.isInitialized) {
        await dataSource.query('SELECT 1');
        console.log('✓ Database connection verified');
        dbReady = true;
        break;
      }
    } catch (err: any) {
      console.warn(`DB check attempt ${attempt + 1}/10 failed (${err.message}), retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  if (!dbReady) {
    console.error('✗ Database failed to initialize after 10 attempts');
    process.exit(1);
  }

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('College Course Enrollment API')
    .setDescription('NestJS Course Enrollment System')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const basePort = parseInt(process.env.PORT || '3000', 10) || 3000;
  let port = basePort;
  const maxAttempts = 5; // try basePort..basePort+maxAttempts-1

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      await app.listen(port);
      console.log(`Server running on http://localhost:${port}`);
      console.log(`Swagger running on http://localhost:${port}/api`);
      return;
    } catch (err: any) {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is in use, trying port ${port + 1}...`);
        port += 1;
        try {
          await app.close();
        } catch (_) {}
        // continue to next attempt
        continue;
      }

      console.error('Failed to start server:', err);
      process.exit(1);
    }
  }

  console.error(`Could not bind server to any port in range ${basePort}-${port}. Free a port and try again.`);
  process.exit(1);
}
bootstrap();
