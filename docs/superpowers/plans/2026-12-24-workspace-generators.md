# Workspace project generators Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let an agent create each workspace project with one custom Nx generator command that already applies the current tooling repairs.

**Architecture:** Keep this repository a schema source, not an Nx workspace. Add `plugins/nx-clean-architecture/` as a local Nx plugin. `install.sh` copies it to `tools/nx-clean-architecture/` in the consumer. Each generator wraps the official Nx factory when one exists, then repairs tooling on the same `Tree`. `workspace-engineer` lists only those custom commands.

**Tech Stack:** Nx 24.1.1 generators, `@nx/devkit`, `@nx/angular`, `@nx/nest`, `@nx/js`, TypeScript, Node.js `node --test`, `tsx`, OpenSpec schema YAML, `install.sh`.

## Global Constraints

- Success criterion: one custom generator command leaves the project usable for tooling. Feature code stays in skill cards.
- Scope is workspace projects only: Angular app, Nest service, design-system, UI library, shared library, API client, `docs/`.
- Invoke with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- Plugin package name is `@nx-clean-architecture/plugin`. Source lives in `plugins/nx-clean-architecture/`. Consumer path is `tools/nx-clean-architecture/`.
- Official Nx generators are forbidden for these project types. If the plugin is missing, pause and reinstall the schema.
- If the project already exists, the generator throws and changes no files.
- Generators do not create `modules/`, pages, commands, controllers, tokens or the nine UI primitives.
- Skills still inspect Angular 22, NestJS 12 and MikroORM 7. Generators assume Nx 24 and current majors.
- `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs` or `bin/archive-change.mjs`.
- Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-workspace-generators-design.md`.

## File map

Create:

- `package.json`
- `pnpm-lock.yaml`
- `plugins/nx-clean-architecture/package.json`
- `plugins/nx-clean-architecture/generators.json`
- `plugins/nx-clean-architecture/tsconfig.json`
- `plugins/nx-clean-architecture/src/lib/project.ts`
- `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- `plugins/nx-clean-architecture/src/lib/nest-service.ts`
- `plugins/nx-clean-architecture/src/lib/ui-library.ts`
- `plugins/nx-clean-architecture/src/lib/api-client.ts`
- `plugins/nx-clean-architecture/src/lib/docs.ts`
- `plugins/nx-clean-architecture/src/generators/angular-application/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-service/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/design-system/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/ui-library/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/shared-library/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/api-client/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/docs/{generator.ts,schema.json,schema.d.ts}`
- `tests/generators.test.ts`
- `tests/generators.smoke.test.ts`

Modify:

- `.github/workflows/test.yml`
- `README.md`
- `install.sh`
- `tests/install.test.mjs`
- `tests/guidance.test.mjs`
- `skills/workspace-engineer/SKILL.md`
- `skills/workspace-engineer/references/monorepo.md`
- `skills/workspace-engineer/references/packages.md`
- `skills/workspace-engineer/references/documentation/docs.md`
- `skills/art-director/references/design-system.md`
- `skills/frontend-engineer/references/architecture.md`
- `skills/backend-engineer/references/microservices.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`

Keep `tests/guidance.test.mjs` asserting `/docs-json`, `outside production` and `module folder` on `microservices.md` if those strings remain there. After `monorepo.md` drops official recipes, stop asserting `pnpm nx g @nx/angular:application` and `Post-generate checklist`.

---

### Task 1: Fail guidance and install tests for the plugin path

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `tests/install.test.mjs`

**Interfaces:**

- Consumes: current `monorepo.md` recipes and install copy of skills
- Produces: failing assertions for custom generator commands, schema `version: 24`, and `tools/nx-clean-architecture/package.json`

- [ ] **Step 1: Update guidance assertions**

In `tests/guidance.test.mjs`, replace:

```js
  assert.match(monorepo, /pnpm nx g @nx\/angular:application/);
  assert.match(monorepo, /Post-generate checklist/);
```

with:

```js
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:angular-application/);
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:nest-service/);
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:docs/);
  assert.doesNotMatch(monorepo, /pnpm nx g @nx\/angular:application/);
  assert.doesNotMatch(monorepo, /Post-generate checklist/);
```

Replace:

```js
  assert.match(schemaYaml, /^version: 23$/m);
```

with:

```js
  assert.match(schemaYaml, /^version: 24$/m);
```

Keep `assert.match(monorepo, /\/docs-json/)` only if that string stays in `monorepo.md`. After Task 8 it will live on `microservices.md` and `packages.md`. Change those three monorepo assertions to:

```js
  assert.match(microservices, /\/docs-json/);
  assert.match(microservices, /outside production/);
  assert.match(microservices, /module folder/);
```

- [ ] **Step 2: Update install assertions**

In the existing-Nx install test, after the engineer-skill loop, add:

```js
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/package.json')), true);
  assert.equal(
    JSON.parse(readFileSync(join(root, 'tools/nx-clean-architecture/package.json'), 'utf8')).name,
    '@nx-clean-architecture/plugin'
  );
```

Add the same two assertions for `created` in the create-workspace install test.

- [ ] **Step 3: Run the targeted tests and confirm they fail**

Run:

```sh
node --test tests/guidance.test.mjs tests/install.test.mjs
```

Expected: FAIL. Guidance fails on the custom generator command or `version: 24`. Install fails because `tools/nx-clean-architecture/package.json` does not exist.

---

### Task 2: Add the plugin toolchain this repository can test

**Files:**

- Create: `package.json`
- Create: `plugins/nx-clean-architecture/package.json`
- Create: `plugins/nx-clean-architecture/generators.json`
- Create: `plugins/nx-clean-architecture/tsconfig.json`
- Modify: `.github/workflows/test.yml`
- Modify: `README.md`

**Interfaces:**

- Consumes: nothing from earlier tasks
- Produces: `pnpm test` that still runs `node --test`, plus `tsx` for later generator tests. Plugin package name `@nx-clean-architecture/plugin`.

- [ ] **Step 1: Write the repository package.json**

```json
{
  "name": "openspec-schemas",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test && node --import tsx --test tests/generators.test.ts tests/generators.smoke.test.ts"
  },
  "devDependencies": {
    "@nx/angular": "24.1.1",
    "@nx/devkit": "24.1.1",
    "@nx/js": "24.1.1",
    "@nx/nest": "24.1.1",
    "@nx/storybook": "24.1.1",
    "nx": "24.1.1",
    "tsx": "4.20.6",
    "typescript": "5.9.3"
  }
}
```

- [ ] **Step 2: Write the plugin package files**

`plugins/nx-clean-architecture/package.json`:

```json
{
  "name": "@nx-clean-architecture/plugin",
  "version": "0.0.0",
  "private": true,
  "generators": "./generators.json"
}
```

`plugins/nx-clean-architecture/generators.json`:

```json
{
  "generators": {
    "angular-application": {
      "factory": "./src/generators/angular-application/generator",
      "schema": "./src/generators/angular-application/schema.json",
      "description": "Create an Angular application with typecheck, proxy and Playwright repairs"
    },
    "nest-service": {
      "factory": "./src/generators/nest-service/generator",
      "schema": "./src/generators/nest-service/schema.json",
      "description": "Create a NestJS service with MikroORM, OpenAPI and Swagger wiring"
    },
    "design-system": {
      "factory": "./src/generators/design-system/generator",
      "schema": "./src/generators/design-system/schema.json",
      "description": "Create the design-system library shell"
    },
    "ui-library": {
      "factory": "./src/generators/ui-library/generator",
      "schema": "./src/generators/ui-library/schema.json",
      "description": "Create the UI library and Storybook tooling"
    },
    "shared-library": {
      "factory": "./src/generators/shared-library/generator",
      "schema": "./src/generators/shared-library/schema.json",
      "description": "Create a shared TypeScript library"
    },
    "api-client": {
      "factory": "./src/generators/api-client/generator",
      "schema": "./src/generators/api-client/schema.json",
      "description": "Create a generated Angular API client package"
    },
    "docs": {
      "factory": "./src/generators/docs/generator",
      "schema": "./src/generators/docs/schema.json",
      "description": "Create the Zensical docs project"
    }
  }
}
```

`plugins/nx-clean-architecture/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Install dependencies**

Run:

```sh
corepack enable
pnpm install
```

Expected: `pnpm-lock.yaml` is created. `pnpm exec tsx --version` prints a version.

- [ ] **Step 4: Update CI and README**

In `.github/workflows/test.yml`, after Set up Node.js, add:

```yaml
      - name: Enable pnpm
        run: corepack enable

      - name: Install dependencies
        run: pnpm install --frozen-lockfile
```

Keep the existing `node --test` step until Task 9 adds generator tests. After Task 9, replace `run: node --test` with `run: pnpm test`.

In `README.md` Local checks, replace the test command with:

```sh
pnpm install
pnpm test
openspec schema validate nx-clean-architecture
```

`--frozen-lockfile` in CI requires the lockfile from Step 3 to be present.

---

### Task 3: Shared project guard and Angular repairs

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/project.ts`
- Create: `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- Create: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `@nx/devkit` `Tree`, `joinPathFragments`, `updateJson`, `readProjectConfiguration`, `updateProjectConfiguration`
- Produces:
  - `assertProjectDoesNotExist(tree: Tree, root: string): void`
  - `applyAngularApplicationRepairs(tree: Tree, options: { name: string; port: number; apiOrigin: string }): void`

- [ ] **Step 1: Write the failing helper tests**

Create `tests/generators.test.ts`:

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { assertProjectDoesNotExist } from '../plugins/nx-clean-architecture/src/lib/project.ts';
import { applyAngularApplicationRepairs } from '../plugins/nx-clean-architecture/src/lib/angular-application.ts';

test('assertProjectDoesNotExist throws when the project root exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{}\n');
  assert.throws(() => assertProjectDoesNotExist(tree, 'apps/portal'), /already exists/);
});

test('applyAngularApplicationRepairs writes typecheck, proxy and Playwright files', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: { typecheck: { executor: 'nx:run-commands' }, serve: { options: {} } },
    })
  );
  tree.write('apps/portal/tsconfig.app.json', '{ "compilerOptions": {} }\n');
  applyAngularApplicationRepairs(tree, {
    name: 'portal',
    port: 4300,
    apiOrigin: 'http://localhost:3000',
  });
  assert.equal(tree.exists('apps/portal/tsconfig.typecheck.json'), true);
  assert.match(tree.read('apps/portal/proxy.conf.mjs', 'utf8') ?? '', /text\/html/);
  assert.match(tree.read('apps/portal/proxy.e2e.conf.mjs', 'utf8') ?? '', /text\/html/);
  assert.match(tree.read('apps/portal/playwright.config.ts', 'utf8') ?? '', /workers:\s*1/);
  const project = JSON.parse(tree.read('apps/portal/project.json', 'utf8') ?? '{}');
  assert.match(JSON.stringify(project.targets.typecheck), /tsconfig\.typecheck\.json/);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL with `Cannot find module` for the helper files.

- [ ] **Step 3: Write the helpers**

`plugins/nx-clean-architecture/src/lib/project.ts`:

```ts
import { Tree } from '@nx/devkit';

export function assertProjectDoesNotExist(tree: Tree, root: string): void {
  if (tree.exists(root) || tree.children(root).length > 0) {
    throw new Error(`Project root ${root} already exists`);
  }
}

export function tags(platform: string, type: string, scope: string): string[] {
  return [`platform:${platform}`, `type:${type}`, `scope:${scope}`];
}
```

`plugins/nx-clean-architecture/src/lib/angular-application.ts`:

```ts
import {
  Tree,
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';

function proxySource(apiOrigin: string): string {
  return `export default {
  '/api': {
    target: '${apiOrigin}',
    secure: false,
    changeOrigin: true,
    bypass(req) {
      if (req.headers.accept?.includes('text/html')) {
        return '/index.html';
      }
    },
  },
};
`;
}

export function applyAngularApplicationRepairs(
  tree: Tree,
  options: { name: string; port: number; apiOrigin: string }
): void {
  const root = joinPathFragments('apps', options.name);
  tree.write(
    joinPathFragments(root, 'tsconfig.typecheck.json'),
    JSON.stringify(
      {
        extends: './tsconfig.app.json',
        compilerOptions: {
          rootDir: '../..',
          declarationMap: false,
        },
        include: ['src/**/*.ts'],
      },
      null,
      2
    ) + '\n'
  );
  tree.write(joinPathFragments(root, 'proxy.conf.mjs'), proxySource(options.apiOrigin));
  tree.write(joinPathFragments(root, 'proxy.e2e.conf.mjs'), proxySource(options.apiOrigin));
  tree.write(
    joinPathFragments(root, 'playwright.config.ts'),
    `import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 1,
  use: { baseURL: 'http://localhost:${options.port}' },
  webServer: [
    {
      command: 'pnpm nx serve-e2e ${options.name}',
      url: 'http://localhost:${options.port}',
      reuseExistingServer: false,
    },
  ],
});
`
  );

  const project = readProjectConfiguration(tree, options.name);
  project.targets = project.targets ?? {};
  project.targets.typecheck = {
    executor: 'nx:run-commands',
    options: {
      command: `tsc -p apps/${options.name}/tsconfig.typecheck.json --noEmit`,
    },
  };
  project.targets.serve = {
    ...(project.targets.serve ?? {}),
    options: {
      ...(project.targets.serve?.options ?? {}),
      port: options.port,
      proxyConfig: `apps/${options.name}/proxy.conf.mjs`,
    },
  };
  project.targets['serve-e2e'] = {
    executor: 'nx:run-commands',
    options: {
      command: `pnpm nx serve ${options.name} --port=${options.port} --proxyConfig=apps/${options.name}/proxy.e2e.conf.mjs`,
    },
  };
  updateProjectConfiguration(tree, options.name, project);
}
```

If `tree.children(root)` throws on a missing directory, treat a missing root as not existing:

```ts
export function assertProjectDoesNotExist(tree: Tree, root: string): void {
  if (tree.exists(joinPathFragments(root, 'project.json')) || tree.exists(root)) {
    throw new Error(`Project root ${root} already exists`);
  }
}
```

Use `project.json` as the existence signal so an empty directory does not count.

- [ ] **Step 4: Run the helper tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS.

---

### Task 4: Angular application generator

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/angular-application/schema.json`
- Create: `plugins/nx-clean-architecture/src/generators/angular-application/schema.d.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-application/generator.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `assertProjectDoesNotExist`, `applyAngularApplicationRepairs`, `applicationGenerator` from `@nx/angular/generators`
- Produces: default export `angularApplicationGenerator(tree, schema)` where schema is `{ name: string; scope: string; port?: number; backendProject?: string }`

- [ ] **Step 1: Add the failing existing-project test**

Append to `tests/generators.test.ts`:

```ts
import angularApplicationGenerator from '../plugins/nx-clean-architecture/src/generators/angular-application/generator.ts';

test('angular-application throws when the app already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
  await assert.rejects(
    () => angularApplicationGenerator(tree, { name: 'portal', scope: 'customers' }),
    /already exists/
  );
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL because the generator module is missing.

- [ ] **Step 3: Write the generator schema and factory**

`schema.d.ts`:

```ts
export interface AngularApplicationGeneratorSchema {
  name: string;
  scope: string;
  port?: number;
  backendProject?: string;
}
```

`schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-application",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Application name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "scope": {
      "type": "string",
      "description": "Business scope tag without the scope: prefix"
    },
    "port": {
      "type": "number",
      "description": "Serve port",
      "default": 4300
    },
    "backendProject": {
      "type": "string",
      "description": "Existing Nest service used by the proxy"
    }
  },
  "required": ["name", "scope"]
}
```

`generator.ts`:

```ts
import { Tree, formatFiles, readProjectConfiguration } from '@nx/devkit';
import { applicationGenerator } from '@nx/angular/generators';
import { applyAngularApplicationRepairs } from '../../lib/angular-application';
import { assertProjectDoesNotExist, tags } from '../../lib/project';
import { AngularApplicationGeneratorSchema } from './schema';

function apiOrigin(tree: Tree, backendProject?: string): string {
  if (!backendProject) {
    return 'http://localhost:3000';
  }
  if (!tree.exists(`microservices/${backendProject}/project.json`)) {
    throw new Error(`Backend project ${backendProject} does not exist`);
  }
  const project = readProjectConfiguration(tree, backendProject);
  const port = project.targets?.serve?.options?.port ?? 3000;
  return `http://localhost:${port}`;
}

export default async function angularApplicationGenerator(
  tree: Tree,
  schema: AngularApplicationGeneratorSchema
): Promise<void> {
  assertProjectDoesNotExist(tree, `apps/${schema.name}`);
  const port = schema.port ?? 4300;
  await applicationGenerator(tree, {
    name: schema.name,
    directory: `apps/${schema.name}`,
    tags: tags('frontend', 'app', schema.scope).join(','),
    routing: true,
    style: 'css',
    prefix: 'app',
    strict: true,
    unitTestRunner: 'vitest-angular',
    e2eTestRunner: 'playwright',
    linter: 'eslint',
  });
  applyAngularApplicationRepairs(tree, {
    name: schema.name,
    port,
    apiOrigin: apiOrigin(tree, schema.backendProject),
  });
  await formatFiles(tree);
}
```

If the installed `@nx/angular` types reject a field, drop only that field and keep directory, tags, routing, style, prefix, strict, unitTestRunner, e2eTestRunner and linter.

- [ ] **Step 4: Run the generator unit tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS for the existing-project test. The official factory is not called when `apps/portal/project.json` already exists.

---

### Task 5: Nest service generator

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/nest-service.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-service/{generator.ts,schema.json,schema.d.ts}`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `assertProjectDoesNotExist`, `tags`, `applicationGenerator` from `@nx/nest`
- Produces: `applyNestServiceRepairs(tree: Tree, name: string): void` and default export `nestServiceGenerator`

- [ ] **Step 1: Add failing Nest repair tests**

Append:

```ts
import { applyNestServiceRepairs } from '../plugins/nx-clean-architecture/src/lib/nest-service.ts';
import nestServiceGenerator from '../plugins/nx-clean-architecture/src/generators/nest-service/generator.ts';

test('applyNestServiceRepairs writes MikroORM, OpenAPI and Swagger wiring', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', JSON.stringify({ name: 'customers', root: 'microservices/customers', targets: {} }));
  tree.write('microservices/customers/src/main.ts', 'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n');
  tree.write('microservices/customers/src/app/app.module.ts', 'import { Module } from \'@nestjs/common\';\n@Module({})\nexport class AppModule {}\n');
  applyNestServiceRepairs(tree, 'customers');
  assert.match(tree.read('microservices/customers/src/core/persistence/mikro-orm.config.ts', 'utf8') ?? '', /forRootAsync|DATABASE_URL|ReflectMetadataProvider/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /SwaggerModule\.setup\('docs'/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /NODE_ENV/);
  const project = JSON.parse(tree.read('microservices/customers/project.json', 'utf8') ?? '{}');
  assert.equal(Boolean(project.targets.openapi), true);
});

test('nest-service throws when the service already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  await assert.rejects(
    () => nestServiceGenerator(tree, { name: 'customers', scope: 'customers' }),
    /already exists/
  );
});
```

- [ ] **Step 2: Run and confirm failure**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL on missing Nest helper or generator modules.

- [ ] **Step 3: Write Nest repairs and generator**

`plugins/nx-clean-architecture/src/lib/nest-service.ts`:

```ts
import {
  Tree,
  addDependenciesToPackageJson,
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';

export function applyNestServiceRepairs(tree: Tree, name: string) {
  const root = joinPathFragments('microservices', name);
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.config.ts'),
    `import { defineConfig } from '@mikro-orm/postgresql';
import { ReflectMetadataProvider } from '@mikro-orm/core';

export default defineConfig({
  metadataProvider: ReflectMetadataProvider,
  clientUrl: process.env.DATABASE_URL,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  dbName: process.env.DB_NAME,
  entities: ['./dist/modules'],
  entitiesTs: ['./src/modules'],
  migrations: { path: './dist/migrations', pathTs: './src/migrations' },
});
`
  );
  tree.write(
    joinPathFragments(root, 'src/core/persistence/mikro-orm.module.ts'),
    `import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import config from './mikro-orm.config';

@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      useFactory: () => config,
    }),
  ],
})
export class PersistenceModule {}
`
  );

  const appModulePath = tree.exists(joinPathFragments(root, 'src/app/app.module.ts'))
    ? joinPathFragments(root, 'src/app/app.module.ts')
    : joinPathFragments(root, 'src/app.module.ts');
  const appModule = tree.read(appModulePath, 'utf8') ?? '';
  if (!appModule.includes('PersistenceModule')) {
    tree.write(
      appModulePath,
      `import { PersistenceModule } from './core/persistence/mikro-orm.module';\n${appModule.replace(
        '@Module({',
        '@Module({\n  imports: [PersistenceModule],'
      )}`
    );
  }

  const mainPath = joinPathFragments(root, 'src/main.ts');
  const main = tree.read(mainPath, 'utf8') ?? '';
  if (!main.includes("SwaggerModule.setup('docs'")) {
    tree.write(
      mainPath,
      main.replace(
        'await app.listen',
        `if (process.env.NODE_ENV !== 'production') {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('${name}').setVersion('1').build());
    SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs-json' });
  }
  await app.listen`
      )
    );
  }

  const project = readProjectConfiguration(tree, name);
  project.targets = project.targets ?? {};
  project.targets.openapi = {
    executor: 'nx:run-commands',
    outputs: [`{projectRoot}/openapi.json`],
    options: {
      command: `pnpm nx build ${name} && node ${root}/dist/generate-openapi.js`,
    },
  };
  updateProjectConfiguration(tree, name, project);

  tree.write(
    joinPathFragments(root, 'src/generate-openapi.ts'),
    `import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('${name}').setVersion('1').build());
  writeFileSync('microservices/${name}/openapi.json', JSON.stringify(document, null, 2));
  await app.close();
}

void generate();
`
  );

  return addDependenciesToPackageJson(
    tree,
    {
      '@mikro-orm/core': '^7.0.0',
      '@mikro-orm/postgresql': '^7.0.0',
      '@mikro-orm/nestjs': '^7.0.0',
      '@mikro-orm/decorators/legacy': '^7.0.0',
      '@mikro-orm/migrations': '^7.0.0',
      '@nestjs/swagger': '^11.0.0',
    },
    {}
  );
}
```

If Nx generated `src/app.module.ts` instead of `src/app/app.module.ts`, keep the existence check above. If `generate-openapi.ts` imports the wrong `AppModule` path, match the path Nx wrote.

`schema.json` requires `name` and `scope`, with `name` from argv index 0. `generator.ts`:

```ts
import { Tree, formatFiles, installPackagesTask } from '@nx/devkit';
import { applicationGenerator } from '@nx/nest';
import { applyNestServiceRepairs } from '../../lib/nest-service';
import { assertProjectDoesNotExist, tags } from '../../lib/project';
import { NestServiceGeneratorSchema } from './schema';

export default async function nestServiceGenerator(tree: Tree, schema: NestServiceGeneratorSchema) {
  assertProjectDoesNotExist(tree, `microservices/${schema.name}`);
  await applicationGenerator(tree, {
    name: schema.name,
    directory: `microservices/${schema.name}`,
    tags: tags('backend', 'microservice', schema.scope).join(','),
    unitTestRunner: 'vitest',
    linter: 'eslint',
    e2eTestRunner: 'none',
  });
  const install = applyNestServiceRepairs(tree, schema.name);
  await formatFiles(tree);
  return () => {
    installPackagesTask(tree);
    return install;
  };
}
```

- [ ] **Step 4: Run the generator unit tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS.

---

### Task 6: Library generators

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/ui-library.ts`
- Create: `plugins/nx-clean-architecture/src/generators/design-system/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/ui-library/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/shared-library/{generator.ts,schema.json,schema.d.ts}`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `libraryGenerator` from `@nx/js`, `libraryGenerator` from `@nx/angular/generators`, `storybookConfigurationGenerator` from `@nx/angular/generators` or `@nx/storybook`
- Produces: `applyUiLibraryRepairs(tree: Tree): void`

- [ ] **Step 1: Add failing UI repair tests**

```ts
import { applyUiLibraryRepairs } from '../plugins/nx-clean-architecture/src/lib/ui-library.ts';

test('applyUiLibraryRepairs points Storybook outDir outside src and removes the stub', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('packages/frontend/ui/.storybook/tsconfig.json', '{ "compilerOptions": { "outDir": "./src" } }\n');
  tree.write('packages/frontend/ui/src/lib/ui/ui.component.ts', 'export class UiComponent {}\n');
  tree.write('packages/frontend/ui/package.json', '{ "name": "@org/ui" }\n');
  applyUiLibraryRepairs(tree);
  assert.match(tree.read('packages/frontend/ui/.storybook/tsconfig.json', 'utf8') ?? '', /dist\/out-tsc\/ui-storybook/);
  assert.equal(tree.exists('packages/frontend/ui/src/lib/ui/ui.component.ts'), false);
  assert.match(tree.read('packages/frontend/ui/package.json', 'utf8') ?? '', /"tslib"/);
});
```

- [ ] **Step 2: Run and confirm failure**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL on missing `ui-library` helper.

- [ ] **Step 3: Write library generators**

`plugins/nx-clean-architecture/src/lib/ui-library.ts`:

```ts
import { Tree, joinPathFragments, updateJson } from '@nx/devkit';

export function applyUiLibraryRepairs(tree: Tree): void {
  const tsconfigPath = 'packages/frontend/ui/.storybook/tsconfig.json';
  if (tree.exists(tsconfigPath)) {
    updateJson(tree, tsconfigPath, json => {
      json.compilerOptions = json.compilerOptions ?? {};
      json.compilerOptions.outDir = 'dist/out-tsc/ui-storybook';
      delete json.compilerOptions.noEmit;
      return json;
    });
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
  updateJson(tree, 'packages/frontend/ui/package.json', json => {
    json.peerDependencies = { ...(json.peerDependencies ?? {}), tslib: '^2.3.0' };
    return json;
  });
}
```

`design-system/generator.ts`:

```ts
import { Tree, formatFiles } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, tags } from '../../lib/project';

export default async function designSystemGenerator(tree: Tree) {
  assertProjectDoesNotExist(tree, 'packages/frontend/design-system');
  await libraryGenerator(tree, {
    name: 'design-system',
    directory: 'packages/frontend/design-system',
    tags: tags('frontend', 'library', 'shared').join(','),
    bundler: 'tsc',
    unitTestRunner: 'vitest',
    linter: 'eslint',
  });
  if (!tree.exists('packages/frontend/design-system/README.md')) {
    tree.write('packages/frontend/design-system/README.md', '# design-system\n\nTokens live here. Do not invent values in this generator.\n');
  }
  await formatFiles(tree);
}
```

`shared-library/schema.json` requires `name` from argv index 0. `shared-library/generator.ts`:

```ts
import { Tree, formatFiles } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, tags } from '../../lib/project';
import { SharedLibraryGeneratorSchema } from './schema';

export default async function sharedLibraryGenerator(tree: Tree, schema: SharedLibraryGeneratorSchema) {
  if (schema.name === 'result') {
    throw new Error('Do not create packages/shared/result');
  }
  assertProjectDoesNotExist(tree, `packages/shared/${schema.name}`);
  await libraryGenerator(tree, {
    name: schema.name,
    directory: `packages/shared/${schema.name}`,
    tags: tags('shared', 'library', 'shared').join(','),
    bundler: 'tsc',
    unitTestRunner: 'vitest',
    linter: 'eslint',
  });
  if (!tree.exists(`packages/shared/${schema.name}/README.md`)) {
    tree.write(`packages/shared/${schema.name}/README.md`, `# ${schema.name}\n`);
  }
  await formatFiles(tree);
}
```

`ui-library/generator.ts`:

```ts
import { Tree, formatFiles } from '@nx/devkit';
import { libraryGenerator, storybookConfigurationGenerator } from '@nx/angular/generators';
import { applyUiLibraryRepairs } from '../../lib/ui-library';
import { assertProjectDoesNotExist, tags } from '../../lib/project';

export default async function uiLibraryGenerator(tree: Tree) {
  assertProjectDoesNotExist(tree, 'packages/frontend/ui');
  await libraryGenerator(tree, {
    name: 'ui',
    directory: 'packages/frontend/ui',
    importPath: '@org/ui',
    buildable: true,
    prefix: 'nx',
    standalone: true,
    strict: true,
    tags: tags('frontend', 'library', 'shared').join(','),
    unitTestRunner: 'vitest-angular',
    linter: 'eslint',
  });
  await storybookConfigurationGenerator(tree, {
    project: 'ui',
    tsConfiguration: true,
    generateStories: false,
    interactionTests: true,
    configureStaticServe: true,
    linter: 'eslint',
  });
  applyUiLibraryRepairs(tree);
  await formatFiles(tree);
}
```

Empty `schema.json` files for `design-system` and `ui-library` use `"properties": {}` and `"required": []`.

- [ ] **Step 4: Run the generator unit tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS.

---

### Task 7: API client and docs generators

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/api-client.ts`
- Create: `plugins/nx-clean-architecture/src/lib/docs.ts`
- Create: `plugins/nx-clean-architecture/src/generators/api-client/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/docs/{generator.ts,schema.json,schema.d.ts}`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `assertProjectDoesNotExist`
- Produces:
  - `writeApiClientProject(tree: Tree, service: string): void`
  - `writeDocsProject(tree: Tree): void`
  - `assertUvAvailable(): void` throws when `uv` is not on `PATH`

- [ ] **Step 1: Add failing client and docs tests**

```ts
import { writeApiClientProject } from '../plugins/nx-clean-architecture/src/lib/api-client.ts';
import { writeDocsProject } from '../plugins/nx-clean-architecture/src/lib/docs.ts';
import docsGenerator from '../plugins/nx-clean-architecture/src/generators/docs/generator.ts';

test('writeApiClientProject creates ng-openapi wiring without generated sources', () => {
  const tree = createTreeWithEmptyWorkspace();
  writeApiClientProject(tree, 'customers');
  assert.equal(tree.exists('packages/frontend/api-clients/customers/project.json'), true);
  assert.match(tree.read('packages/frontend/api-clients/customers/ng-openapi.mjs', 'utf8') ?? '', /clientName/);
  assert.equal(tree.exists('packages/frontend/api-clients/customers/src/generated/index.ts'), false);
});

test('writeDocsProject writes zensical nav as a list', () => {
  const tree = createTreeWithEmptyWorkspace();
  writeDocsProject(tree);
  assert.match(tree.read('docs/zensical.toml', 'utf8') ?? '', /docs_dir = "content"/);
  assert.match(tree.read('docs/zensical.toml', 'utf8') ?? '', /nav = \[/);
  assert.doesNotMatch(tree.read('docs/zensical.toml', 'utf8') ?? '', /\[project\.nav\]/);
  assert.equal(tree.exists('docs/content/index.md'), true);
  assert.equal(tree.exists('docs/content/workspace/index.md'), true);
});

test('docs generator fails when docs already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('docs/project.json', '{ "name": "docs", "root": "docs" }\n');
  await assert.rejects(() => docsGenerator(tree, {}), /already exists/);
});
```

- [ ] **Step 2: Run and confirm failure**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL on missing client or docs modules.

- [ ] **Step 3: Write the helpers and generators**

`plugins/nx-clean-architecture/src/lib/api-client.ts`:

```ts
import { Tree, joinPathFragments } from '@nx/devkit';

export function writeApiClientProject(tree: Tree, service: string): void {
  const root = joinPathFragments('packages/frontend/api-clients', service);
  tree.write(
    joinPathFragments(root, 'project.json'),
    JSON.stringify(
      {
        name: `${service}-api-client`,
        root,
        tags: ['platform:frontend', 'type:library', 'scope:shared'],
        targets: {
          generate: {
            executor: 'nx:run-commands',
            dependsOn: [`${service}:openapi`],
            options: { command: `pnpm exec ng-openapi -c ${root}/ng-openapi.mjs` },
          },
        },
      },
      null,
      2
    ) + '\n'
  );
  tree.write(
    joinPathFragments(root, 'ng-openapi.mjs'),
    `export default {
  clientName: '${service}',
  input: 'microservices/${service}/openapi.json',
  output: '${root}/src/generated',
};
`
  );
  tree.write(joinPathFragments(root, 'src/index.ts'), 'export {};\n');
  tree.write(joinPathFragments(root, 'README.md'), `# ${service} API client\n\nGenerated sources live in \`src/generated\` and must not be edited.\n`);
  tree.write(joinPathFragments(root, 'eslint.generated.mjs'), "export default [{ ignores: ['src/generated/**'] }];\n");
}
```

`api-client/generator.ts` requires `name`, fails if `packages/frontend/api-clients/<name>/project.json` exists, then calls `writeApiClientProject`. Missing `microservices/<name>/project.json` does not fail.

`plugins/nx-clean-architecture/src/lib/docs.ts`:

```ts
import { spawnSync } from 'node:child_process';
import { Tree } from '@nx/devkit';

export function assertUvAvailable(): void {
  const result = spawnSync('uv', ['--version'], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error('uv is required to create docs/');
  }
}

export function writeDocsProject(tree: Tree): void {
  tree.write(
    'docs/project.json',
    JSON.stringify(
      {
        name: 'docs',
        root: 'docs',
        tags: ['platform:docs', 'type:docs', 'scope:shared'],
        targets: {
          serve: { executor: 'nx:run-commands', options: { command: 'uv run zensical serve', cwd: 'docs' } },
          build: { executor: 'nx:run-commands', options: { command: 'uv run zensical build', cwd: 'docs' } },
        },
      },
      null,
      2
    ) + '\n'
  );
  tree.write('docs/package.json', '{ "name": "docs", "private": true }\n');
  tree.write('docs/pyproject.toml', '[project]\nname = "docs"\nversion = "0.0.0"\ndependencies = ["zensical"]\n');
  tree.write(
    'docs/zensical.toml',
    `[project]
docs_dir = "content"
site_dir = "site"
nav = [
  { "Home" = "index.md" },
  { "Workspace" = "workspace/index.md" },
]
`
  );
  tree.write('docs/content/index.md', '# Workspace\n\n## Documentation\n\nReplace this stub with workspace facts after generation.\n');
  tree.write('docs/content/workspace/index.md', '# Workspace\n\n## Shared libraries\n\nReplace this stub with workspace facts after generation.\n');
  tree.write('docs/.gitignore', 'site/\n.venv/\n');
}
```

`docs/generator.ts`:

```ts
import { spawnSync } from 'node:child_process';
import { Tree, formatFiles } from '@nx/devkit';
import { assertUvAvailable, writeDocsProject } from '../../lib/docs';
import { assertProjectDoesNotExist } from '../../lib/project';

export default async function docsGenerator(tree: Tree) {
  assertUvAvailable();
  assertProjectDoesNotExist(tree, 'docs');
  writeDocsProject(tree);
  await formatFiles(tree);
  return () => {
    const result = spawnSync('uv', ['lock'], { cwd: 'docs', encoding: 'utf8' });
    if (result.status !== 0) {
      throw new Error(result.stderr || 'uv lock failed');
    }
  };
}
```

- [ ] **Step 4: Run the generator unit tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS.

---

### Task 8: Installer copies the committed plugin

**Files:**

- Modify: `install.sh`
- Modify: `tests/install.test.mjs`

**Interfaces:**

- Consumes: `plugins/nx-clean-architecture/`
- Produces: `copy_plugin()` that writes `tools/nx-clean-architecture/` and updates `pnpm-workspace.yaml`

- [ ] **Step 1: Stub pnpm in install tests**

In `fakeTools`, add:

```js
  stubBin(bin, 'pnpm', `#!/usr/bin/env bash
set -euo pipefail
printf 'pnpm %s\\n' "$*" >> "${log}"
exit 0
`);
```

- [ ] **Step 2: Run install tests and confirm they still fail on the missing plugin**

Run:

```sh
node --test tests/install.test.mjs
```

Expected: FAIL because `copy_plugin` is not implemented yet.

- [ ] **Step 3: Copy and register the plugin**

Add to `install.sh`:

```sh
copy_plugin() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  local source="${SCHEMA_ROOT}/plugins/nx-clean-architecture"
  local target="tools/nx-clean-architecture"
  [[ -f "${source}/package.json" ]] || die "Missing plugins/nx-clean-architecture/package.json in the schema source"
  mkdir -p tools
  rm -rf "${target}"
  run_step "Installing nx-clean-architecture plugin..." cp -R "${source}" "${target}"

  if [[ -f pnpm-workspace.yaml ]]; then
    if ! grep -Fq 'tools/*' pnpm-workspace.yaml; then
      printf '\n  - tools/*\n' >> pnpm-workspace.yaml
    fi
  else
    printf 'packages:\n  - tools/*\n' > pnpm-workspace.yaml
  fi

  if have pnpm; then
    run_step "Linking nx-clean-architecture plugin..." pnpm install
  fi
}
```

Call `copy_plugin` from `main` immediately after `copy_engineer_skills`.

Do not add `tools/nx-clean-architecture` to `.gitignore`.

If `pnpm-workspace.yaml` uses a different list shape, keep existing globs and add `tools/*` once.

- [ ] **Step 4: Run install tests**

Run:

```sh
node --test tests/install.test.mjs
```

Expected: PASS. The plugin `package.json` exists after install.

---

### Task 9: Point skills and schema at the generators

**Files:**

- Modify: `skills/workspace-engineer/SKILL.md`
- Modify: `skills/workspace-engineer/references/monorepo.md`
- Modify: `skills/workspace-engineer/references/packages.md`
- Modify: `skills/workspace-engineer/references/documentation/docs.md`
- Modify: `skills/art-director/references/design-system.md`
- Modify: `skills/frontend-engineer/references/architecture.md`
- Modify: `skills/backend-engineer/references/microservices.md`
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `CHANGELOG.md`
- Modify: `.github/workflows/test.yml`

**Interfaces:**

- Consumes: generator names from Task 2
- Produces: schema revision `24` and skill text that names only custom generators

- [ ] **Step 1: Rewrite workspace-engineer scaffolding rules**

`SKILL.md` hard rules replace the official generator line with:

```markdown
- Create workspace projects only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `tools/nx-clean-architecture/package.json` is missing, report that path and pause. Do not call `@nx/angular:application`, `@nx/nest:application` or other official project generators for these types.
```

`monorepo.md` read line becomes `Read for impact analysis, project tags or scaffolding.`

Replace the Scaffolding and Post-generate checklist sections with:

```markdown
## Scaffolding

Use only these commands. Pass `--no-interactive`. If the project already exists, reuse it. Do not regenerate it.

```sh
pnpm nx g @nx-clean-architecture/plugin:design-system --no-interactive
pnpm nx g @nx-clean-architecture/plugin:ui-library --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-application <app> --scope=<ctx> --port=4300 --no-interactive
pnpm nx g @nx-clean-architecture/plugin:nest-service <service> --scope=<ctx> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:shared-library <name> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:api-client <service> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:docs --no-interactive
```

Each generator finishes typecheck, proxy, Playwright harness, Storybook emit, MikroORM wiring, OpenAPI targets, Swagger mount, client package wiring or the docs project files. Do not repeat those repairs for a project this change just generated. Repair an older incomplete project by hand with the current skill rules.
```

Keep `/docs-json` and module-folder wording on `microservices.md`. Keep `packages.md` OpenAPI pitfalls, and add: `Create a missing client package with the api-client generator.`

In `docs.md` Project section, add: `If docs/ is missing, create it with the docs generator. Consult workspace-engineer.`

- [ ] **Step 2: Update the other skills and schema files**

`art-director/references/design-system.md` Scaffold correctives: keep the token, catalog and Storybook verification rules. Replace “Scaffold with the Nx library and Storybook recipes from workspace-engineer. After generation:” with “Create `packages/frontend/ui` with the `ui-library` generator. Then verify:”.

`frontend-engineer/references/architecture.md` Proxy: keep the HTML bypass rule for later feature work. Add: `A new app from the angular-application generator already has proxy.conf.mjs.`

`backend-engineer/references/microservices.md`: keep MikroORM, Swagger and tag rules. Add: `A new service from the nest-service generator already has core/persistence, compiled OpenAPI and non-production /docs.`

`bootstrap.md` Scaffold section:

```markdown
Consult `workspace-engineer` and run the matching `@nx-clean-architecture/plugin` generator. If the plugin is missing, pause and reinstall the schema.
```

`feature.md` scaffolding sentence:

```markdown
When scaffolding new projects in the same feature, consult `workspace-engineer` and run the matching `@nx-clean-architecture/plugin` generator.
```

`schema.yaml` apply instruction replace the post-generate checklist sentence with:

```text
If scaffolding is required, consult `workspace-engineer` and run the matching `@nx-clean-architecture/plugin` generator before claiming targets are ready.
```

Set `version: 24`.

Schema README install list: add that the installer copies `tools/nx-clean-architecture/`. Add troubleshooting rows:

```markdown
| Workspace project scaffolding uses `@nx/angular:application` or `@nx/nest:application` | Run `@nx-clean-architecture/plugin:<generator>`. Consult `workspace-engineer` |
| `tools/nx-clean-architecture/package.json` is missing | Reinstall the schema. Consult `workspace-engineer` |
```

CHANGELOG tree revision `24` and Unreleased bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `24`. A local Nx plugin at `tools/nx-clean-architecture` generates workspace projects. `workspace-engineer` runs those generators instead of official Nx recipes and a post-generate checklist. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
```

In `.github/workflows/test.yml`, change the test step to `pnpm test`.

- [ ] **Step 3: Run guidance and install tests**

Run:

```sh
node --test tests/guidance.test.mjs tests/install.test.mjs
openspec schema validate nx-clean-architecture
```

Expected: PASS. Schema is valid.

---

### Task 10: Smoke the generators in a temporary Nx workspace

**Files:**

- Create: `tests/generators.smoke.test.ts`

**Interfaces:**

- Consumes: install.sh, plugin generators, `create-nx-workspace@24.1.1`
- Produces: smoke coverage for key generated files

- [ ] **Step 1: Write the smoke test**

```ts
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = join(fileURLToPath(new URL('.', import.meta.url)), '..');

function run(command: string, args: string[], cwd: string) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', env: { ...process.env, OPENSPEC_TELEMETRY: '0' } });
  assert.equal(result.status, 0, `${command} ${args.join(' ')}\n${result.stderr}\n${result.stdout}`);
  return result;
}

test('generators create usable workspace projects', { timeout: 600_000 }, t => {
  if (process.env.OPENSPEC_SKIP_GENERATOR_SMOKE === '1') {
    t.skip('OPENSPEC_SKIP_GENERATOR_SMOKE=1');
  }

  const root = mkdtempSync(join(tmpdir(), 'openspec-generators-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  run('pnpm', ['dlx', 'create-nx-workspace@24.1.1', 'smoke', '--preset=apps', '--pm=pnpm', '--nxCloud=skip', '--interactive=false'], root);
  const workspace = join(root, 'smoke');
  run('bash', [join(repo, 'install.sh')], workspace);

  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:design-system', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:ui-library', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:nest-service', 'customers', '--scope=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:angular-application', 'portal', '--scope=customers', '--backendProject=customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:shared-library', 'arch', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:api-client', 'customers', '--no-interactive'], workspace);
  run('pnpm', ['nx', 'g', '@nx-clean-architecture/plugin:docs', '--no-interactive'], workspace);

  assert.match(readFileSync(join(workspace, 'apps/portal/project.json'), 'utf8'), /tsconfig\.typecheck\.json/);
  assert.equal(existsSync(join(workspace, 'apps/portal/proxy.conf.mjs')), true);
  assert.match(readFileSync(join(workspace, 'microservices/customers/src/core/persistence/mikro-orm.module.ts'), 'utf8'), /forRootAsync/);
  assert.match(readFileSync(join(workspace, 'packages/frontend/ui/.storybook/tsconfig.json'), 'utf8'), /dist\/out-tsc\/ui-storybook/);
  assert.match(readFileSync(join(workspace, 'docs/zensical.toml'), 'utf8'), /nav = \[/);
});
```

`install.sh` in the smoke workspace needs a TTY-less env:

```ts
env: {
  ...process.env,
  OPENSPEC_SCHEMA: 'nx-clean-architecture',
  OPENSPEC_SCHEMAS_SOURCE: repo,
  OPENSPEC_YES: '1',
  OPENSPEC_SKIP_CLI_UPDATE: '1',
  OPENSPEC_TELEMETRY: '0',
}
```

Pass that env to the install `spawnSync`. If `uv` is missing on the machine, install it before asserting docs, or fail with the generator error.

- [ ] **Step 2: Run the smoke test**

Run:

```sh
pnpm exec tsx --test tests/generators.smoke.test.ts
```

Expected: PASS. The temp directory is deleted.

If a generator option name differs in Nx 24.1.1, fix the factory to the installed option and keep the smoke assertions.

- [ ] **Step 3: Run the full suite**

Run:

```sh
pnpm test
openspec schema validate nx-clean-architecture
```

Expected: PASS. Schema is valid.

Do not run AC-001 through AC-010.

---

## Spec coverage

| Spec requirement | Task |
| --- | --- |
| Local plugin and invoke names | 2, 4, 5, 6, 7 |
| Install copies committed plugin | 8 |
| Seven generators and tooling repairs | 3, 4, 5, 6, 7 |
| Existing project fails | 3, 4, 5, 7 |
| Official generators forbidden | 9 |
| Skill and schema routing | 9 |
| Schema revision 24 | 1, 9 |
| Unit, install, guidance and smoke tests | 1, 3, 8, 9, 10 |
| No feature generators | no task writes them |
| No repair generator | no task writes one |
