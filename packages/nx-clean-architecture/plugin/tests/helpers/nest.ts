import type { Tree } from '@nx/devkit';
import nestEntityGenerator from '../../src/generators/nest/nest-entity/generator.ts';
import nestErrorsGenerator from '../../src/generators/nest/nest-errors/generator.ts';
import nestModuleGenerator from '../../src/generators/nest/nest-module/generator.ts';
import nestRepositoryGenerator from '../../src/generators/nest/nest-repository/generator.ts';
import { fixture } from './fixtures.ts';
import { seedResult } from './result.ts';

export function seedNestService(tree: Tree, service = fixture.service): void {
  tree.write(`microservices/${service}/project.json`, `{ "name": "${service}", "root": "microservices/${service}" }\n`);
  tree.write(
    `microservices/${service}/src/app.module.ts`,
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
  );
}

export async function seedNestModule(
  tree: Tree,
  options: { service?: string; module?: string } = {}
): Promise<void> {
  const service = options.service ?? fixture.service;
  const moduleName = options.module ?? fixture.module;
  seedNestService(tree, service);
  await nestModuleGenerator(tree, { name: moduleName, service });
}

export async function seedNestDomain(tree: Tree): Promise<void> {
  await seedNestModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: fixture.entity, module: fixture.module, service: fixture.service });
  await nestErrorsGenerator(tree, { module: fixture.module, service: fixture.service });
  await nestRepositoryGenerator(tree, { name: fixture.entity, module: fixture.module, service: fixture.service });
}
