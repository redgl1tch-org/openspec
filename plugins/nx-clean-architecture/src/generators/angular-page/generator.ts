import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertAppExists,
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../../lib/frontend.js';
import { addAppRoute } from '../../lib/frontend-wiring.js';
import { classify } from '../../lib/names.js';
import type { AngularPageGeneratorSchema } from './schema.js';

export default async function angularPageGenerator(tree: Tree, schema: AngularPageGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments('apps', schema.app, 'src/app/pages', schema.name);
  assertFileDoesNotExist(tree, joinPathFragments(dir, `${schema.name}.page.ts`));
  if (schema.module) {
    assertModuleExists(tree, schema.app, schema.module);
    const facade = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
    if (!tree.exists(facade)) {
      throw new Error(`${facade} is missing. Run angular-facade.`);
    }
  }
  const page = `${classify(schema.name)}Page`;
  const coreImport = schema.module
    ? `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ${classify(schema.module)}Facade } from '../../modules/${schema.module}';
`
    : `import { ChangeDetectionStrategy, Component } from '@angular/core';
`;
  const field = schema.module ? `  private readonly ${schema.module} = inject(${classify(schema.module)}Facade);\n` : '';
  tree.write(
    joinPathFragments(dir, `${schema.name}.page.ts`),
    `${coreImport}
@Component({
  selector: 'app-${schema.name}-page',
  templateUrl: './${schema.name}.page.html',
  styleUrl: './${schema.name}.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${page} {
${field}}
`
  );
  tree.write(joinPathFragments(dir, `${schema.name}.page.html`), `<h1 i18n>${classify(schema.name)}</h1>\n`);
  tree.write(joinPathFragments(dir, `${schema.name}.page.scss`), '');
  addAppRoute(tree, schema.app, schema.name, schema.module);
  await formatFiles(tree);
}
