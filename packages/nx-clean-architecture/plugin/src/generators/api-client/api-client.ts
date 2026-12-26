import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../lib/render-template.js';

export function writeApiClientProject(tree: Tree, service: string): void {
  const root = joinPathFragments('packages/frontend/api-clients', service);
  tree.write(
    joinPathFragments(root, 'project.json'),
    renderTemplate(libTemplate('api-client/project.json'), { service, root })
  );
  tree.write(
    joinPathFragments(root, 'ng-openapi.mjs'),
    renderTemplate(libTemplate('api-client/ng-openapi.mjs'), { service, root })
  );
  tree.write(joinPathFragments(root, 'src/index.ts'), renderTemplate(libTemplate('api-client/index.ts')));
  tree.write(joinPathFragments(root, 'README.md'), renderTemplate(libTemplate('api-client/README.md'), { service }));
  tree.write(
    joinPathFragments(root, 'eslint.generated.mjs'),
    renderTemplate(libTemplate('api-client/eslint.generated.mjs'))
  );
}
