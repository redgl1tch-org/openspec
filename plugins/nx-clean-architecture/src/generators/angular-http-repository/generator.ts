import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertClientExists,
  assertFileDoesNotExist,
  assertModuleExists,
  clientImport,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { addProvider, ensureProvideImport } from '../../lib/frontend-wiring.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { AngularHttpRepositoryGeneratorSchema } from './schema.js';

export default async function angularHttpRepositoryGenerator(
  tree: Tree,
  schema: AngularHttpRepositoryGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertClientExists(tree, schema.client);
  const root = moduleRoot(schema.app, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.model.ts`),
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.http-repository.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  const resultImport = resolveResultImport(tree);
  tree.write(
    path,
    `import { inject } from '@angular/core';
import type { Result } from '${resultImport}';
import * as generatedClient from '${clientImport(schema.client)}';
import { ${model}Repository } from '../../domain/${schema.name}.repository';
import type { ${model} } from '../../domain/${schema.name}.model';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';
import { toDomain, toDto } from './${schema.name}.mapper';

void generatedClient;
void toDomain;
void toDto;

export class ${model}HttpRepository extends ${model}Repository {
  private readonly api = inject(Object);

  async findById(_id: string): Promise<Result<${model}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${model}HttpRepository.findById`)}
  }
}
`
  );
  ensureProvideImport(tree, schema.app, schema.module, `import { ${model}Repository } from './domain/${schema.name}.repository';`);
  ensureProvideImport(
    tree,
    schema.app,
    schema.module,
    `import { ${model}HttpRepository } from './infrastructure/http/${schema.name}.http-repository';`
  );
  addProvider(tree, schema.app, schema.module, `{ provide: ${model}Repository, useClass: ${model}HttpRepository }`);
  await formatFiles(tree);
}
