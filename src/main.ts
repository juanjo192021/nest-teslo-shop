import { SwaggerDocumentOptions } from './../node_modules/@nestjs/swagger/dist/interfaces/swagger-document-options.interface.d';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('Teslo RESTFul API')
    .setDescription('Teslo Shop endpoints')
    .setVersion('1.0')
    //.addTag('TesloShop')
    .build();

  // const options: SwaggerDocumentOptions = {
  //   operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  //   autoTagControllers: true,
  // };
  // const documentFactory = () => SwaggerModule.createDocument(app, config, options);

  // const options: SwaggerCustomOptions = {
  //   ui: false, // Swagger UI is disabled
  //   raw: ['json'], // JSON API definition is still accessible (YAML is disabled)
  // };
  // SwaggerModule.setup('api', app, options);

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);

  logger.log(`Application running on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
