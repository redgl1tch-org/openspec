import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '<%= appModuleImport %>';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('<%= name %>').setVersion('1').build());
  writeFileSync('microservices/<%= name %>/openapi.json', JSON.stringify(document, null, 2));
  await app.close();
}

void generate();
