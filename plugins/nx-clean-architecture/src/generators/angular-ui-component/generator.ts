import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../../lib/frontend.js';
import { classify } from '../../lib/names.js';
import type { AngularUiComponentGeneratorSchema } from './schema.js';

export default async function angularUiComponentGenerator(
  tree: Tree,
  schema: AngularUiComponentGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/ui', schema.name);
  const path = joinPathFragments(dir, `${schema.name}.component.ts`);
  assertFileDoesNotExist(tree, path);
  const component = `${classify(schema.name)}Component`;
  tree.write(
    path,
    `import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-${schema.name}',
  templateUrl: './${schema.name}.component.html',
  styleUrl: './${schema.name}.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${component} {
  readonly value = input('');
  readonly changed = output<string>();
}
`
  );
  tree.write(joinPathFragments(dir, `${schema.name}.component.html`), `<p i18n>{{ value() }}</p>\n`);
  tree.write(joinPathFragments(dir, `${schema.name}.component.scss`), '');
  await formatFiles(tree);
}
