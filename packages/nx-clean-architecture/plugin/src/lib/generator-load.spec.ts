import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'vitest';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../../tests/helpers/workspace.ts';

test('plugin generators load under Node native TypeScript stripping', { timeout: 60_000 }, () => {
  const repo = repoRoot();
  const plugin = join(repo, 'packages/nx-clean-architecture/plugin');
  const register = join(repo, 'node_modules/nx/dist/src/plugins/js/utils/register.js');
  for (const name of [
    'angular-application',
    'nest-microservice',
    'design-system',
    'ui-library',
    'shared-library',
    'api-client',
    'docs',
    'angular-module',
    'angular-errors',
    'angular-model',
    'angular-repository',
    'angular-command',
    'angular-query',
    'angular-mapper',
    'angular-http-repository',
    'angular-facade',
    'angular-page',
    'angular-feature',
    'angular-environment',
    'angular-ui-component',
    'nest-module',
    'nest-entity',
    'nest-value-object',
    'nest-errors',
    'nest-repository',
    'nest-command',
    'nest-query',
    'nest-controller',
    'nest-feature',
    'nest-local-dev',
    'nest-health',
    'nest-orm-entity',
    'nest-mapper',
    'nest-mikro-orm-repository',
    'nest-event',
    'nest-event-publisher',
    'nest-event-consumer',
  ]) {
    const group = name.startsWith('angular-') ? 'angular' : name.startsWith('nest-') ? 'nest' : undefined;
    const generator = pathToFileURL(join(plugin, 'src/generators', ...(group ? [group] : []), name, 'generator.ts')).href;
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { createRequire } from 'node:module';
createRequire(${JSON.stringify(pathToFileURL(join(repo, 'package.json')).href)})(${JSON.stringify(register)}).ensureNodeNextEsmResolverRegistered();
await import(${JSON.stringify(generator)});`,
      ],
      { cwd: repo, encoding: 'utf8' }
    );
    assert.equal(result.status, 0, `${name}\n${result.stderr}\n${result.stdout}`);
  }
});
