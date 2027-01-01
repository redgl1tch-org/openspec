import { installPackagesTask, joinPathFragments, updateJson } from '@nx/devkit';
import type { GeneratorCallback, Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../lib/render-template.js';
import {
  addWorkspaceDependency,
  angularMajorRange,
  ensurePnpmWorkspaceGlob,
} from '../../lib/dependencies.js';

export function writeApiClientProject(tree: Tree, service: string): GeneratorCallback {
  const root = joinPathFragments('packages/frontend/api-clients', service);
  const rootPrefix = '../'.repeat(root.split('/').length);
  const packageName = `${service}-api-client`;

  tree.write(
    joinPathFragments(root, 'project.json'),
    renderTemplate(libTemplate('api-client/project.json'), { service, root })
  );
  tree.write(
    joinPathFragments(root, 'ng-openapi.mjs'),
    renderTemplate(libTemplate('api-client/ng-openapi.mjs'), { service, rootPrefix })
  );
  tree.write(
    joinPathFragments(root, 'package.json'),
    renderTemplate(libTemplate('api-client/package.json'), {
      service,
      angularVersion: angularMajorRange(tree),
    })
  );
  tree.write(
    joinPathFragments(root, 'tsconfig.json'),
    renderTemplate(libTemplate('api-client/tsconfig.json'), { rootPrefix })
  );
  tree.write(
    joinPathFragments(root, 'eslint.config.mjs'),
    renderTemplate(libTemplate('api-client/eslint.config.mjs'), { rootPrefix })
  );
  tree.write(joinPathFragments(root, 'src/index.ts'), renderTemplate(libTemplate('api-client/index.ts')));
  tree.write(joinPathFragments(root, 'README.md'), renderTemplate(libTemplate('api-client/README.md'), { service }));

  let changed = addWorkspaceDependency(tree, packageName);

  if (tree.exists('tsconfig.base.json')) {
    updateJson(tree, 'tsconfig.base.json', json => {
      json.compilerOptions = json.compilerOptions ?? {};
      json.compilerOptions.paths = json.compilerOptions.paths ?? {};
      if (!json.compilerOptions.paths[packageName]) {
        json.compilerOptions.paths[packageName] = [`${root}/src/index.ts`];
        changed = true;
      }
      return json;
    });
  }

  if (tree.exists('tsconfig.json')) {
    updateJson(tree, 'tsconfig.json', json => {
      const references = Array.isArray(json.references) ? json.references : [];
      if (!references.some((ref: { path?: string }) => ref?.path === `./${root}` || ref?.path === root)) {
        references.push({ path: `./${root}` });
        json.references = references;
        changed = true;
      }
      return json;
    });
  }

  if (ensurePnpmWorkspaceGlob(tree, 'packages/frontend/api-clients/*')) {
    changed = true;
  }

  return changed ? () => installPackagesTask(tree) : () => {};
}
