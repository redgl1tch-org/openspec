import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { addModuleImportItem, backendSnippet, ensureModuleImport } from '../../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestOrmEntityGeneratorSchema } from './schema.js';

export default async function nestOrmEntityGenerator(tree: Tree, schema: NestOrmEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'orm-entity.ts'), { entity }));
  const repoPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  if (tree.exists(repoPath)) {
    ensureModuleImport(
      tree,
      schema.service,
      schema.module,
      backendSnippet('named-import.ts', { symbol: 'MikroOrmModule', from: '@mikro-orm/nestjs' })
    );
    ensureModuleImport(
      tree,
      schema.service,
      schema.module,
      backendSnippet('named-import.ts', {
        symbol: `${entity}OrmEntity`,
        from: `./infrastructure/persistence/${schema.name}.orm-entity`,
      })
    );
    addModuleImportItem(tree, schema.service, schema.module, backendSnippet('for-feature.ts', { entity }));
  }
  await formatFiles(tree);
}
