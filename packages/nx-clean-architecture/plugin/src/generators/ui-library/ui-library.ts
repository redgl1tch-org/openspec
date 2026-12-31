import { joinPathFragments, updateJson } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function applyUiLibraryRepairs(tree: Tree): void {
  const tsconfigPath = 'packages/frontend/ui/.storybook/tsconfig.json';
  if (tree.exists(tsconfigPath)) {
    updateJson(tree, tsconfigPath, json => {
      json.compilerOptions = json.compilerOptions ?? {};
      json.compilerOptions.outDir = 'dist/out-tsc/ui-storybook';
      delete json.compilerOptions.noEmit;
      json.compilerOptions.lib = Array.from(new Set([...(json.compilerOptions.lib ?? []), 'ES2022', 'DOM']));
      return json;
    });
  }
  for (const projectTsconfig of ['packages/frontend/ui/tsconfig.json', 'packages/frontend/ui/tsconfig.lib.json']) {
    if (tree.exists(projectTsconfig)) {
      updateJson(tree, projectTsconfig, json => {
        json.compilerOptions = json.compilerOptions ?? {};
        json.compilerOptions.lib = Array.from(new Set([...(json.compilerOptions.lib ?? []), 'ES2022', 'DOM']));
        return json;
      });
    }
  }
  for (const duplicate of ['main.js', 'preview.js']) {
    const path = joinPathFragments('packages/frontend/ui/.storybook', duplicate);
    const tsPath = path.replace(/\.js$/, '.ts');
    if (tree.exists(path) && tree.exists(tsPath)) {
      tree.delete(path);
    }
  }
  for (const stub of [
    'packages/frontend/ui/src/lib/ui/ui.component.ts',
    'packages/frontend/ui/src/lib/ui/ui.component.html',
    'packages/frontend/ui/src/lib/ui/ui.component.scss',
    'packages/frontend/ui/src/lib/ui/ui.component.spec.ts',
  ]) {
    if (tree.exists(stub)) {
      tree.delete(stub);
    }
  }
  // Do not inject an unused tslib peer dependency; Angular's own dependency graph provides it.
}
