import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished, test } from 'vitest';
import { fileURLToPath } from 'node:url';

const repo = join(fileURLToPath(new URL('.', import.meta.url)), '../../../../..');

function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = process.env) {
  const tsxLoader = join(repo, 'node_modules/tsx/dist/loader.mjs');
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...env,
      OPENSPEC_TELEMETRY: '0',
      NX_PREFER_NODE_STRIP_TYPES: 'false',
      NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${tsxLoader}`].filter(Boolean).join(' '),
    },
  });
  assert.equal(result.status, 0, `${command} ${args.join(' ')}\n${result.stderr}\n${result.stdout}`);
  return result;
}

test.skipIf(process.env.OPENSPEC_SKIP_GENERATOR_SMOKE === '1')('generators create usable workspace projects', { timeout: 600_000 }, () => {

  const root = mkdtempSync(join(tmpdir(), 'openspec-generators-'));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  run('pnpm', ['pack', '--pack-destination', root], join(repo, 'packages/nx-clean-architecture/plugin'));
  const pluginPackage = join(root, 'nx-clean-architecture-plugin-0.0.0-beta.tgz');

  run(
    'pnpm',
    [
      'dlx',
      'create-nx-workspace@24.1.1',
      'smoke',
      '--preset=empty',
      '--pm=pnpm',
      '--nxCloud=skip',
      '--interactive=false',
    ],
    root
  );
  const workspace = join(root, 'smoke');
  run('bash', [join(repo, 'packages/nx-clean-architecture/installer/install.sh')], workspace, {
    ...process.env,
    OPENSPEC_SCHEMA: 'nx-clean-architecture',
    OPENSPEC_SCHEMAS_SOURCE: repo,
    OPENSPEC_YES: '1',
    OPENSPEC_SKIP_CLI_UPDATE: '1',
    OPENSPEC_NX_PLUGIN_URL: pluginPackage,
    OPENSPEC_TELEMETRY: '0',
  });

  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:design-system', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:ui-library', '--no-interactive'], workspace);
  run(
    'pnpm',
    ['nx', 'g', '@nx-clean-architecture/plugin:nest-service', 'customers', '--scope=customers', '--no-interactive'],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:angular-application',
      'portal',
      '--scope=customers',
      '--backendProject=customers',
      '--no-interactive',
    ],
    workspace
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:shared-library', 'arch', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:api-client', 'customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:docs', '--no-interactive'], workspace);

  writeFileSync(
    join(workspace, 'packages/shared/arch/src/index.ts'),
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-module', 'customers', '--app=portal', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-errors', '--module=customers', '--app=portal', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-model', 'customer', '--module=customers', '--app=portal', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-repository', 'customer', '--module=customers', '--app=portal', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-mapper', 'customer', '--module=customers', '--app=portal', '--no-interactive'], workspace);
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:angular-http-repository',
      'customer',
      '--module=customers',
      '--app=portal',
      '--client=customers',
      '--no-interactive',
    ],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:angular-command',
      'create-customer',
      '--module=customers',
      '--app=portal',
      '--repository=customer',
      '--no-interactive',
    ],
    workspace
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-facade', '--module=customers', '--app=portal', '--no-interactive'], workspace);
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:angular-page',
      'create-customer',
      '--app=portal',
      '--module=customers',
      '--no-interactive',
    ],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:angular-ui-component',
      'customer-form',
      '--module=customers',
      '--app=portal',
      '--no-interactive',
    ],
    workspace
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-module', 'customers', '--service=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-errors', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-entity', 'customer', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-value-object', 'customer-name', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-repository', 'customer', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:nest-command',
      'create-customer',
      '--module=customers',
      '--service=customers',
      '--repository=customer',
      '--no-interactive',
    ],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:nest-query',
      'get-customer-by-id',
      '--module=customers',
      '--service=customers',
      '--repository=customer',
      '--no-interactive',
    ],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:nest-controller',
      'create-customer',
      '--module=customers',
      '--service=customers',
      '--use-case=create-customer',
      '--no-interactive',
    ],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:nest-controller',
      'get-customer-by-id',
      '--module=customers',
      '--service=customers',
      '--use-case=get-customer-by-id',
      '--no-interactive',
    ],
    workspace
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-orm-entity', 'customer', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-mapper', 'customer', '--module=customers', '--service=customers', '--no-interactive'], workspace);
  run(
    'pnpm',
    ['nx', 'g', '@nx-clean-architecture/plugin:nest-mikro-orm-repository', 'customer', '--module=customers', '--service=customers', '--no-interactive'],
    workspace
  );
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-event', 'customer-created', '--service=customers', '--no-interactive'], workspace);
  run(
    'pnpm',
    ['nx', 'g', '@nx-clean-architecture/plugin:nest-event-publisher', 'customer-created', '--module=customers', '--service=customers', '--no-interactive'],
    workspace
  );
  run(
    'pnpm',
    [
      'nx',
      'g',
      '@nx-clean-architecture/plugin:nest-event-consumer',
      'customer-created',
      '--module=customers',
      '--service=customers',
      '--use-case=create-customer',
      '--no-interactive',
    ],
    workspace
  );

  run('pnpm', ['nx', 'test', 'customers'], workspace);

  assert.match(readFileSync(join(workspace, 'apps/portal/project.json'), 'utf8'), /tsconfig\.typecheck\.json/);
  assert.equal(existsSync(join(workspace, 'apps/portal/proxy.conf.mjs')), true);
  assert.match(
    readFileSync(join(workspace, 'microservices/customers/src/core/persistence/mikro-orm.module.ts'), 'utf8'),
    /forRootAsync/
  );
  assert.match(
    readFileSync(join(workspace, 'packages/frontend/ui/.storybook/tsconfig.json'), 'utf8'),
    /dist\/out-tsc\/ui-storybook/
  );
  assert.match(readFileSync(join(workspace, 'docs/zensical.toml'), 'utf8'), /nav = \[/);
  assert.equal(existsSync(join(workspace, 'apps/portal/src/app/modules/customers/provide-customers.ts')), true);
  assert.match(readFileSync(join(workspace, 'apps/portal/src/app/app.routes.ts'), 'utf8'), /create-customer/);
  assert.match(
    readFileSync(join(workspace, 'apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts'), 'utf8'),
    /exec\(/
  );
  assert.match(
    readFileSync(join(workspace, 'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts'), 'utf8'),
    /asReadonly/
  );
  assert.match(readFileSync(join(workspace, 'apps/portal/project.json'), 'utf8'), /@angular\/localize\/init/);
  const nestAppModule = existsSync(join(workspace, 'microservices/customers/src/app/app.module.ts'))
    ? 'microservices/customers/src/app/app.module.ts'
    : 'microservices/customers/src/app.module.ts';
  assert.equal(existsSync(join(workspace, 'microservices/customers/src/modules/customers/customers.module.ts')), true);
  assert.match(readFileSync(join(workspace, nestAppModule), 'utf8'), /CustomersModule/);
  assert.match(
    readFileSync(
      join(workspace, 'microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts'),
      'utf8'
    ),
    /exec\(/
  );
  assert.match(
    readFileSync(
      join(workspace, 'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.ts'),
      'utf8'
    ),
    /@ApiTags\('customers'\)/
  );
  assert.match(
    readFileSync(
      join(workspace, 'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.ts'),
      'utf8'
    ),
    /extends CustomerRepository/
  );
  assert.match(
    readFileSync(join(workspace, 'microservices/customers/src/core/events/customer-created.event.ts'), 'utf8'),
    /version: 1/
  );
});
