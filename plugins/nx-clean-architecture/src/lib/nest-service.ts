import {
  addDependenciesToPackageJson,
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function applyNestServiceRepairs(tree: Tree, name: string) {
  const root = joinPathFragments('microservices', name);
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.config.ts'),
    `import { defineConfig } from '@mikro-orm/postgresql';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';

export default defineConfig({
  metadataProvider: ReflectMetadataProvider,
  clientUrl: process.env.DATABASE_URL,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  dbName: process.env.DB_NAME,
  entities: ['./dist/modules'],
  entitiesTs: ['./src/modules'],
  migrations: { path: './dist/migrations', pathTs: './src/migrations' },
});
`
  );
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.module.ts'),
    `import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import config from './mikro-orm.config';

@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      useFactory: () => config,
    }),
  ],
})
export class PersistenceModule {}
`
  );

  const nestedAppModule = joinPathFragments(root, 'src/app/app.module.ts');
  const appModulePath = tree.exists(nestedAppModule)
    ? nestedAppModule
    : joinPathFragments(root, 'src/app.module.ts');
  const persistenceImport = appModulePath.endsWith('src/app/app.module.ts')
    ? '../core/persistence/mikro-orm.module'
    : './core/persistence/mikro-orm.module';
  const appModule = tree.read(appModulePath, 'utf8') ?? '';
  if (!appModule.includes('PersistenceModule')) {
    tree.write(
      appModulePath,
      `import { PersistenceModule } from '${persistenceImport}';\n${appModule.replace(
        '@Module({',
        '@Module({\n  imports: [PersistenceModule],'
      )}`
    );
  }

  const mainPath = joinPathFragments(root, 'src/main.ts');
  const main = tree.read(mainPath, 'utf8') ?? '';
  if (!main.includes("SwaggerModule.setup('docs'")) {
    tree.write(
      mainPath,
      main.replace(
        'await app.listen',
        `if (process.env.NODE_ENV !== 'production') {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('${name}').setVersion('1').build());
    SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs-json' });
  }
  await app.listen`
      )
    );
  }

  const project = readProjectConfiguration(tree, name);
  project.targets = project.targets ?? {};
  project.targets.openapi = {
    executor: 'nx:run-commands',
    outputs: [`{projectRoot}/openapi.json`],
    options: {
      command: `pnpm nx build ${name} && node ${root}/dist/generate-openapi.js`,
    },
  };
  updateProjectConfiguration(tree, name, project);

  const generateImport = tree.exists(nestedAppModule) ? './app/app.module' : './app.module';
  tree.write(
    joinPathFragments(root, 'src/generate-openapi.ts'),
    `import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '${generateImport}';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('${name}').setVersion('1').build());
  writeFileSync('microservices/${name}/openapi.json', JSON.stringify(document, null, 2));
  await app.close();
}

void generate();
`
  );

  return addDependenciesToPackageJson(
    tree,
    {
      '@mikro-orm/core': '^7.0.0',
      '@mikro-orm/postgresql': '^7.0.0',
      '@mikro-orm/nestjs': '^7.0.0',
      '@mikro-orm/decorators': '^7.0.0',
      '@mikro-orm/migrations': '^7.0.0',
      '@nestjs/swagger': '^12.0.0',
      'reflect-metadata': '^0.2.0',
    },
    {}
  );
}
