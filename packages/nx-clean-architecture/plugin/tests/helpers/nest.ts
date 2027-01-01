import type { Tree } from '@nx/devkit';
import nestEntityGenerator from '../../src/generators/nest/nest-entity/generator.ts';
import nestErrorsGenerator from '../../src/generators/nest/nest-errors/generator.ts';
import nestModuleGenerator from '../../src/generators/nest/nest-module/generator.ts';
import nestRepositoryGenerator from '../../src/generators/nest/nest-repository/generator.ts';
import { fixture } from './fixtures.ts';
import { seedResult } from './result.ts';

export function seedNestService(
  tree: Tree,
  service = fixture.service,
  options: { layout?: 'nested' | 'flat' } = {}
): void {
  const layout = options.layout ?? 'nested';
  tree.write(
    `microservices/${service}/project.json`,
    `{ "name": "${service}-service", "root": "microservices/${service}" }\n`
  );
  const appModule = layout === 'flat' ? 'src/app.module.ts' : 'src/app/app.module.ts';
  tree.write(
    `microservices/${service}/${appModule}`,
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
  );
}

export function seedFlatNestService(tree: Tree, service = fixture.service): void {
  seedNestService(tree, service, { layout: 'flat' });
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
