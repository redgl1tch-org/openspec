import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { AngularMapperGeneratorSchema } from './schema.js';

export default async function angularMapperGenerator(tree: Tree, schema: AngularMapperGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(
    path,
    `import type { ${model} } from '../../domain/${schema.name}.model';

export function toDomain(_dto: { id: string }): ${model} {
  ${unimplemented('toDomain')}
}

export function toDto(_model: ${model}): { id: string } {
  ${unimplemented('toDto')}
}
`
  );
  await formatFiles(tree);
}
