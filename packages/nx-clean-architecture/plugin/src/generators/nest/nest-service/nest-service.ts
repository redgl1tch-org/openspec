import {
  addDependenciesToPackageJson,
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';

export function applyNestServiceRepairs(tree: Tree, name: string) {
  const root = joinPathFragments('microservices', name);
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.config.ts'),
    renderTemplate(libTemplate('nest-service/mikro-orm.config.ts'))
  );
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.module.ts'),
    renderTemplate(libTemplate('nest-service/mikro-orm.module.ts'))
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
    const importLine = renderTemplate(libTemplate('nest-service/persistence-import.ts'), { persistenceImport }).replace(
      /\n$/,
      ''
    );
    tree.write(
      appModulePath,
      `${importLine}\n${appModule.replace('@Module({', '@Module({\n  imports: [PersistenceModule],')}`
    );
  }

  const mainPath = joinPathFragments(root, 'src/main.ts');
  const main = tree.read(mainPath, 'utf8') ?? '';
  if (!main.includes("SwaggerModule.setup('docs'")) {
    tree.write(
      mainPath,
      main.replace(
        'await app.listen',
        renderTemplate(libTemplate('nest-service/swagger-main.ts'), { name }).replace(/\n$/, '')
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
    renderTemplate(libTemplate('nest-service/generate-openapi.ts'), {
      appModuleImport: generateImport,
      name,
    })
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
