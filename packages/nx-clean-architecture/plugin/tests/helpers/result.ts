import type { Tree } from '@nx/devkit';
import { fixture } from './fixtures.ts';

export function seedResult(tree: Tree): void {
  tree.write('packages/shared/arch/package.json', `{ "name": "${fixture.resultPackage}" }\n`);
  tree.write(
    'packages/shared/arch/src/index.ts',
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
}
