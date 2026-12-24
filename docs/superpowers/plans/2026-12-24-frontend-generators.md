# Frontend feature generators Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let an agent create each Angular feature artifact with one custom Nx generator command that writes canonical boilerplate and wires composition that already exists.

**Architecture:** Keep this repository a schema source, not an Nx workspace. Add frontend generators to the existing `plugins/nx-clean-architecture/` plugin. Each generator writes card-shaped files on the Nx `Tree`, fails if the artifact already exists, and updates `provide-<module>.ts`, `index.ts`, the facade or `app.routes.ts` only when those files already exist. `frontend-engineer` lists only those custom commands. `angular-application` also wires `@angular/localize` on new apps.

**Tech Stack:** Nx 24.1.1 generators, `@nx/devkit`, TypeScript, Node.js `node --test`, `tsx`, OpenSpec schema YAML.

## Global Constraints

- Success criterion: one custom generator command leaves the artifact in the card shape and wired into composition that already exists. Business rules stay with the agent after a red test.
- Scope is Angular feature artifacts only: module, page, model, repository contract, module errors, command, query, mapper, HTTP repository, facade, module UI component.
- Invoke with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- Plugin package name is `@nx-clean-architecture/plugin`. Source lives in `plugins/nx-clean-architecture/`. Consumer path is `tools/nx-clean-architecture/`.
- Official Nx generators are forbidden for these artifact types. If the plugin is missing, pause and reinstall the schema. Do not call `@nx/angular:component`.
- If the artifact already exists, the generator throws and changes no files.
- Generators write implementation only. They do not write `.spec.ts` files. Placeholder bodies throw `Error('<symbol> is not implemented')`.
- `angular-page` and `angular-ui-component` fail unless `packages/frontend/design-system` and `packages/frontend/ui` exist. They do not check the nine primitives.
- Result imports come from an existing shared package. Prefer `packages/shared/arch` when it exports `Result`. Do not create `packages/shared/result`.
- `angular-http-repository` requires `--client=<service>` and `packages/frontend/api-clients/<service>/`. Never edit `src/generated`.
- Skills still inspect Angular 22. Generators assume Nx 24 and current majors.
- `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs` or `bin/archive-change.mjs`.
- Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-frontend-generators-design.md`.

## File map

Create:

- `plugins/nx-clean-architecture/src/lib/names.ts`
- `plugins/nx-clean-architecture/src/lib/frontend.ts`
- `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- `plugins/nx-clean-architecture/src/generators/angular-module/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-page/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-model/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-repository/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-errors/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-command/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-query/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-mapper/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-http-repository/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-facade/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/angular-ui-component/{generator.ts,schema.json,schema.d.ts}`
- `tests/frontend-generators.test.ts`

Modify:

- `package.json`
- `plugins/nx-clean-architecture/generators.json`
- `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- `plugins/nx-clean-architecture/src/generators/angular-application/generator.ts`
- `tests/generators.test.ts`
- `tests/generators.smoke.test.ts`
- `tests/guidance.test.mjs`
- `skills/frontend-engineer/SKILL.md`
- `skills/frontend-engineer/references/architecture.md`
- `skills/frontend-engineer/references/domain.md`
- `skills/frontend-engineer/references/application.md`
- `skills/frontend-engineer/references/infrastructure.md`
- `skills/frontend-engineer/references/state.md`
- `skills/frontend-engineer/references/ui.md`
- `skills/workspace-engineer/references/monorepo.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`

Keep `tests/guidance.test.mjs` asserting Angular 22, Signal Forms, `CreateCustomerCommand`, `Promise<Result` and `@angular/localize` on the frontend skill cards. After the skill points at generators, also assert the custom frontend generator commands.

---

### Task 1: Fail guidance tests for frontend generators and schema 25

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `package.json`

**Interfaces:**

- Consumes: current `frontend-engineer/SKILL.md` and `schema.yaml` `version: 24`
- Produces: failing assertions for custom frontend generator commands and `version: 25`

- [ ] **Step 1: Point the test script at the new unit file**

In `package.json`, replace the `test` script with:

```json
"test": "node --test && node --import tsx --test tests/generators.test.ts tests/frontend-generators.test.ts tests/generators.smoke.test.ts"
```

- [ ] **Step 2: Update guidance assertions**

In `tests/guidance.test.mjs`, after:

```js
  assert.match(frontendSkill, /Angular 22/);
  assert.match(frontendSkill, /pause/);
```

add:

```js
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-module/);
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-page/);
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-command/);
  assert.match(frontendSkill, /tools\/nx-clean-architecture\/package.json/);
  assert.doesNotMatch(frontendSkill, /@nx\/angular:component/);
```

Replace:

```js
  assert.match(schemaYaml, /^version: 24$/m);
```

with:

```js
  assert.match(schemaYaml, /^version: 25$/m);
```

- [ ] **Step 3: Run guidance tests to verify they fail**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL. `frontendSkill` does not match the custom generator commands, and `schema.yaml` is still `version: 24`.

---

### Task 2: Shared names, guards, Result and client helpers

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/names.ts`
- Create: `plugins/nx-clean-architecture/src/lib/frontend.ts`
- Create: `tests/frontend-generators.test.ts`

**Interfaces:**

- Consumes: Nx `Tree`
- Produces:
  - `classify(value: string): string`
  - `camel(value: string): string`
  - `moduleErrorType(moduleName: string): string`
  - `appRoot(app: string): string`
  - `moduleRoot(app: string, moduleName: string): string`
  - `assertAppExists(tree: Tree, app: string): void`
  - `assertModuleExists(tree: Tree, app: string, moduleName: string): void`
  - `assertFileDoesNotExist(tree: Tree, path: string): void`
  - `assertUiLibrariesExist(tree: Tree): void`
  - `resolveResultImport(tree: Tree): string`
  - `assertClientExists(tree: Tree, client: string): void`

- [ ] **Step 1: Write the failing helper tests**

Create `tests/frontend-generators.test.ts`:

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { classify, moduleErrorType } from '../plugins/nx-clean-architecture/src/lib/names.ts';
import {
  assertAppExists,
  assertClientExists,
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  resolveResultImport,
} from '../plugins/nx-clean-architecture/src/lib/frontend.ts';

test('classify turns kebab-case into PascalCase', () => {
  assert.equal(classify('create-customer'), 'CreateCustomer');
  assert.equal(moduleErrorType('customers'), 'CustomersError');
});

test('assertAppExists throws when the Angular app is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertAppExists(tree, 'portal'), /angular-application/);
});

test('assertModuleExists throws when provide-<module>.ts is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
  assert.throws(() => assertModuleExists(tree, 'portal', 'customers'), /angular-module/);
});

test('assertFileDoesNotExist throws when the artifact exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/src/app/modules/customers/index.ts', 'export {};\n');
  assert.throws(
    () => assertFileDoesNotExist(tree, 'apps/portal/src/app/modules/customers/index.ts'),
    /already exists/
  );
});

test('assertUiLibrariesExist throws when design-system or ui is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertUiLibrariesExist(tree), /design-system|ui/);
});

test('resolveResultImport prefers packages/shared/arch when it exports Result', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write('packages/shared/arch/src/index.ts', 'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n');
  assert.equal(resolveResultImport(tree), '@smoke/arch');
});

test('resolveResultImport fails when no shared package exports Result', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => resolveResultImport(tree), /Result/);
});

test('assertClientExists throws when the api-client package is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertClientExists(tree, 'customers'), /api-client/);
});
```

- [ ] **Step 2: Run helper tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with `Cannot find module` for `names.ts` and `frontend.ts`.

- [ ] **Step 3: Write the helpers**

Create `plugins/nx-clean-architecture/src/lib/names.ts`:

```ts
export function classify(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join('');
}

export function camel(value: string): string {
  const classified = classify(value);
  return classified[0].toLowerCase() + classified.slice(1);
}

export function moduleErrorType(moduleName: string): string {
  return `${classify(moduleName)}Error`;
}

export function unimplemented(symbol: string): string {
  return `throw new Error('${symbol} is not implemented');`;
}
```

Create `plugins/nx-clean-architecture/src/lib/frontend.ts`:

```ts
import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function appRoot(app: string): string {
  return joinPathFragments('apps', app);
}

export function moduleRoot(app: string, moduleName: string): string {
  return joinPathFragments(appRoot(app), 'src/app/modules', moduleName);
}

export function assertAppExists(tree: Tree, app: string): void {
  if (!tree.exists(joinPathFragments(appRoot(app), 'project.json'))) {
    throw new Error(`Angular app ${app} does not exist. Run angular-application.`);
  }
}

export function assertModuleExists(tree: Tree, app: string, moduleName: string): void {
  assertAppExists(tree, app);
  if (!tree.exists(joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`))) {
    throw new Error(`Module ${moduleName} does not exist. Run angular-module.`);
  }
}

export function assertFileDoesNotExist(tree: Tree, path: string): void {
  if (tree.exists(path)) {
    throw new Error(`${path} already exists`);
  }
}

export function assertUiLibrariesExist(tree: Tree): void {
  if (!tree.exists('packages/frontend/design-system/project.json')) {
    throw new Error('packages/frontend/design-system is missing. Run design-system.');
  }
  if (!tree.exists('packages/frontend/ui/project.json')) {
    throw new Error('packages/frontend/ui is missing. Run ui-library.');
  }
}

function packageExportsResult(tree: Tree, root: string): boolean {
  const index = joinPathFragments(root, 'src/index.ts');
  return tree.exists(index) && /\bResult\b/.test(tree.read(index, 'utf8') ?? '');
}

function packageName(tree: Tree, root: string): string {
  const pkg = JSON.parse(tree.read(joinPathFragments(root, 'package.json'), 'utf8') ?? '{}') as {
    name?: string;
  };
  if (!pkg.name) {
    throw new Error(`${root}/package.json is missing a name`);
  }
  return pkg.name;
}

export function resolveResultImport(tree: Tree): string {
  const arch = 'packages/shared/arch';
  if (tree.exists(joinPathFragments(arch, 'package.json')) && packageExportsResult(tree, arch)) {
    return packageName(tree, arch);
  }
  const matches: string[] = [];
  for (const child of tree.children('packages/shared')) {
    const root = joinPathFragments('packages/shared', child);
    if (root !== arch && packageExportsResult(tree, root)) {
      matches.push(packageName(tree, root));
    }
  }
  if (matches.length === 1) {
    return matches[0];
  }
  throw new Error('No unique shared Result package exists. Reuse or create one with shared-library.');
}

export function assertClientExists(tree: Tree, client: string): void {
  if (!tree.exists(joinPathFragments('packages/frontend/api-clients', client, 'project.json'))) {
    throw new Error(`API client ${client} does not exist. Run api-client.`);
  }
}

export function clientImport(client: string): string {
  return `${client}-api-client`;
}
```

- [ ] **Step 4: Run helper tests to verify they pass**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: PASS for the helper tests in this task.

---

### Task 3: Wire localize on angular-application

**Files:**

- Modify: `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-application/generator.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `applyAngularApplicationRepairs(tree, { name, port, apiOrigin })`
- Produces: `applyAngularLocalize(tree: Tree, app: string): void` and root `@angular/localize` dependency

- [ ] **Step 1: Write the failing localize tests**

In `tests/generators.test.ts`, add:

```ts
import { applyAngularLocalize } from '../plugins/nx-clean-architecture/src/lib/angular-application.ts';

test('applyAngularLocalize adds polyfill, Vitest setup and the localize dependency', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('package.json', '{ "name": "smoke" }\n');
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: {
        build: { options: { polyfills: [] } },
        test: { options: {} },
      },
    })
  );
  applyAngularLocalize(tree, 'portal');
  const pkg = JSON.parse(tree.read('package.json', 'utf8') ?? '{}');
  assert.equal(pkg.dependencies['@angular/localize'], '^22.0.0');
  const project = JSON.parse(tree.read('apps/portal/project.json', 'utf8') ?? '{}');
  assert.equal(project.targets.build.options.polyfills.includes('@angular/localize/init'), true);
  assert.match(tree.read('apps/portal/src/test-setup.ts', 'utf8') ?? '', /@angular\/localize\/init/);
  assert.equal(project.targets.test.options.setupFiles.includes('apps/portal/src/test-setup.ts'), true);
});
```

Also extend the existing `applyAngularApplicationRepairs writes typecheck, proxy and Playwright files` fixture `package.json` is not required for that test. Keep that test unchanged.

- [ ] **Step 2: Run the localize test to verify it fails**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: FAIL because `applyAngularLocalize` is not exported.

- [ ] **Step 3: Implement localize wiring**

Append to `plugins/nx-clean-architecture/src/lib/angular-application.ts`:

```ts
import { updateJson } from '@nx/devkit';

export function applyAngularLocalize(tree: Tree, app: string): void {
  if (tree.exists('package.json')) {
    updateJson(tree, 'package.json', json => {
      json.dependencies = json.dependencies ?? {};
      json.dependencies['@angular/localize'] = json.dependencies['@angular/localize'] ?? '^22.0.0';
      return json;
    });
  }
  const setup = joinPathFragments('apps', app, 'src/test-setup.ts');
  const currentSetup = tree.exists(setup) ? tree.read(setup, 'utf8') ?? '' : '';
  if (!currentSetup.includes('@angular/localize/init')) {
    tree.write(setup, `${currentSetup}import '@angular/localize/init';\n`);
  }
  const project = readProjectConfiguration(tree, app);
  project.targets = project.targets ?? {};
  const build = project.targets.build ?? { options: {} };
  const buildOptions = { ...(build.options ?? {}) };
  const polyfills = Array.isArray(buildOptions.polyfills)
    ? [...buildOptions.polyfills]
    : buildOptions.polyfills
      ? [buildOptions.polyfills]
      : [];
  if (!polyfills.includes('@angular/localize/init')) {
    polyfills.push('@angular/localize/init');
  }
  buildOptions.polyfills = polyfills;
  project.targets.build = { ...build, options: buildOptions };
  const testTarget = project.targets.test ?? { options: {} };
  const testOptions = { ...(testTarget.options ?? {}) };
  const setupFiles = Array.isArray(testOptions.setupFiles) ? [...testOptions.setupFiles] : [];
  if (!setupFiles.includes(setup)) {
    setupFiles.push(setup);
  }
  testOptions.setupFiles = setupFiles;
  project.targets.test = { ...testTarget, options: testOptions };
  updateProjectConfiguration(tree, app, project);
}
```

Keep the existing `@nx/devkit` imports in that file. Merge `updateJson` into the existing import list.

Replace `plugins/nx-clean-architecture/src/generators/angular-application/generator.ts` with:

```ts
import { formatFiles, installPackagesTask, readProjectConfiguration, runTasksInSerial } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { applicationGenerator } from '@nx/angular/generators';
import { applyAngularApplicationRepairs, applyAngularLocalize } from '../../lib/angular-application.js';
import { assertProjectDoesNotExist, tags } from '../../lib/project.js';
import type { AngularApplicationGeneratorSchema } from './schema.js';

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
) {
  assertProjectDoesNotExist(tree, `apps/${schema.name}`);
  const port = schema.port ?? 4300;
  const install = await applicationGenerator(tree, {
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
  applyAngularLocalize(tree, schema.name);
  await formatFiles(tree);
  return runTasksInSerial(install, () => installPackagesTask(tree));
}
```

- [ ] **Step 4: Run generator unit tests**

Run:

```sh
pnpm exec tsx --test tests/generators.test.ts
```

Expected: PASS.

---

### Task 4: Module, errors, model and repository generators

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-module/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-errors/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-model/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-repository/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/frontend-generators.test.ts`

**Interfaces:**

- Consumes: Task 2 helpers
- Produces:
  - `writeModuleShell(tree, app, moduleName)`
  - `exportFromIndex(tree, app, moduleName, statement: string)`
  - generators `angular-module`, `angular-errors`, `angular-model`, `angular-repository`

- [ ] **Step 1: Write the failing domain generator tests**

Append to `tests/frontend-generators.test.ts`:

```ts
import angularModuleGenerator from '../plugins/nx-clean-architecture/src/generators/angular-module/generator.ts';
import angularErrorsGenerator from '../plugins/nx-clean-architecture/src/generators/angular-errors/generator.ts';
import angularModelGenerator from '../plugins/nx-clean-architecture/src/generators/angular-model/generator.ts';
import angularRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/angular-repository/generator.ts';

function seedApp(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
}

function seedResult(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write(
    'packages/shared/arch/src/index.ts',
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
}

test('angular-module writes provide and index files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /makeEnvironmentProviders\(\[\]\)/
  );
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '',
    /provideCustomers/
  );
});

test('angular-module throws when the module already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  tree.write('apps/portal/src/app/modules/customers/provide-customers.ts', 'export function provideCustomers() {}\n');
  await assert.rejects(() => angularModuleGenerator(tree, { name: 'customers', app: 'portal' }), /already exists/);
});

test('angular-errors writes CustomersError and exports it from index', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/domain/customers.errors.ts', 'utf8') ?? '',
    /export type CustomersError/
  );
  assert.match(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CustomersError/);
});

test('angular-model writes an immutable Customer model', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/domain/customer.model.ts', 'utf8') ?? '',
    /readonly id: string/
  );
});

test('angular-repository requires model, errors and Result', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () => angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' }),
    /model|errors|Result/
  );
});

test('angular-repository writes an abstract CustomerRepository', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/domain/customer.repository.ts', 'utf8') ?? '';
  assert.match(source, /export abstract class CustomerRepository/);
  assert.match(source, /findById\(id: string\): Promise<Result<Customer, CustomersError>>/);
  assert.match(source, /@smoke\/arch/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with missing generator modules.

- [ ] **Step 3: Write wiring helper and generators**

Create `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`:

```ts
import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { classify } from './names.js';
import { moduleRoot } from './frontend.js';

export function writeModuleShell(tree: Tree, app: string, moduleName: string): void {
  const root = moduleRoot(app, moduleName);
  const symbol = classify(moduleName);
  tree.write(
    joinPathFragments(root, `provide-${moduleName}.ts`),
    `import { makeEnvironmentProviders } from '@angular/core';

export function provide${symbol}() {
  return makeEnvironmentProviders([]);
}
`
  );
  tree.write(joinPathFragments(root, 'index.ts'), `export { provide${symbol} } from './provide-${moduleName}';\n`);
}

export function exportFromIndex(tree: Tree, app: string, moduleName: string, statement: string): void {
  const index = joinPathFragments(moduleRoot(app, moduleName), 'index.ts');
  const current = tree.read(index, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(index, `${current}${statement}\n`);
  }
}

export function addProvider(tree: Tree, app: string, moduleName: string, providerLiteral: string): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`);
  const current = tree.read(path, 'utf8') ?? '';
  if (current.includes(providerLiteral)) {
    return;
  }
  if (current.includes('makeEnvironmentProviders([])')) {
    tree.write(path, current.replace('makeEnvironmentProviders([])', `makeEnvironmentProviders([\n    ${providerLiteral},\n  ])`));
    return;
  }
  tree.write(path, current.replace('makeEnvironmentProviders([', `makeEnvironmentProviders([\n    ${providerLiteral},`));
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-module/schema.d.ts`:

```ts
export interface AngularModuleGeneratorSchema {
  name: string;
  app: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-module/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-module",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Module name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "app": {
      "type": "string",
      "description": "Angular application name"
    }
  },
  "required": ["name", "app"]
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-module/generator.ts`:

```ts
import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, assertFileDoesNotExist, moduleRoot } from '../../lib/frontend.js';
import { writeModuleShell } from '../../lib/frontend-wiring.js';
import type { AngularModuleGeneratorSchema } from './schema.js';

export default async function angularModuleGenerator(tree: Tree, schema: AngularModuleGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertFileDoesNotExist(tree, `${moduleRoot(schema.app, schema.name)}/provide-${schema.name}.ts`);
  writeModuleShell(tree, schema.app, schema.name);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-errors/schema.d.ts`:

```ts
export interface AngularErrorsGeneratorSchema {
  module: string;
  app: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-errors/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-errors",
  "type": "object",
  "properties": {
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" }
  },
  "required": ["module", "app"]
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-errors/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { exportFromIndex } from '../../lib/frontend-wiring.js';
import { moduleErrorType } from '../../lib/names.js';
import type { AngularErrorsGeneratorSchema } from './schema.js';

export default async function angularErrorsGenerator(tree: Tree, schema: AngularErrorsGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.module}.errors.ts`);
  assertFileDoesNotExist(tree, path);
  const errorType = moduleErrorType(schema.module);
  tree.write(path, `export type ${errorType} = { readonly code: 'unexpected' };\n`);
  exportFromIndex(tree, schema.app, schema.module, `export type { ${errorType} } from './domain/${schema.module}.errors';`);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-model/schema.d.ts`:

```ts
export interface AngularModelGeneratorSchema {
  name: string;
  module: string;
  app: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-model/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-model",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Entity name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" }
  },
  "required": ["name", "module", "app"]
}
```

Copy that file to `angular-repository/schema.json` and `angular-mapper/schema.json`, changing `id` to `angular-repository` and `angular-mapper`.

Create `plugins/nx-clean-architecture/src/generators/angular-model/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { exportFromIndex } from '../../lib/frontend-wiring.js';
import { classify } from '../../lib/names.js';
import type { AngularModelGeneratorSchema } from './schema.js';

export default async function angularModelGenerator(tree: Tree, schema: AngularModelGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.name}.model.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(path, `export interface ${model} {\n  readonly id: string;\n}\n`);
  exportFromIndex(tree, schema.app, schema.module, `export type { ${model} } from './domain/${schema.name}.model';`);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-repository/schema.d.ts` and `schema.json` with the same options as `angular-model`.

Create `plugins/nx-clean-architecture/src/generators/angular-repository/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { classify, moduleErrorType } from '../../lib/names.js';
import type { AngularRepositoryGeneratorSchema } from './schema.js';

export default async function angularRepositoryGenerator(tree: Tree, schema: AngularRepositoryGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import type { ${model} } from './${schema.name}.model';
import type { ${moduleErrorType(schema.module)} } from './${schema.module}.errors';

export abstract class ${model}Repository {
  abstract findById(id: string): Promise<Result<${model}, ${moduleErrorType(schema.module)}>>;
}
`
  );
  await formatFiles(tree);
}
```

Register the four generators in `plugins/nx-clean-architecture/generators.json` with the same shape as `angular-application`.

Add the four names to the native TypeScript load list in `tests/generators.test.ts`.

- [ ] **Step 4: Run the frontend generator tests**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts tests/generators.test.ts
```

Expected: PASS.

---

### Task 5: Command and query generators with provider and facade wiring

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/angular-command/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-query/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/frontend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: repository, errors, Result, `addProvider`
- Produces: `angular-command`, `angular-query`, `wireUseCase(tree, app, moduleName, useCase)`

- [ ] **Step 1: Write the failing command and query tests**

Append to `tests/frontend-generators.test.ts`:

```ts
import angularCommandGenerator from '../plugins/nx-clean-architecture/src/generators/angular-command/generator.ts';
import angularQueryGenerator from '../plugins/nx-clean-architecture/src/generators/angular-query/generator.ts';

async function seedDomain(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  seedApp(tree);
  seedResult(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
}

test('angular-command writes exec boilerplate and registers the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  const source =
    tree.read('apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts', 'utf8') ?? '';
  assert.match(source, /export class CreateCustomerCommand/);
  assert.match(source, /async exec\(/);
  assert.match(source, /CreateCustomerCommand.exec is not implemented/);
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /CreateCustomerCommand/
  );
  assert.doesNotMatch(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CreateCustomerCommand/);
});

test('angular-command throws when the repository is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () =>
      angularCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        app: 'portal',
        repository: 'customer',
      }),
    /angular-repository|repository/
  );
});

test('angular-query writes a qry file', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts', 'utf8') ?? '',
    /export class GetCustomerByIdQuery/
  );
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with missing command and query generators.

- [ ] **Step 3: Implement command, query and use-case wiring**

Add to `frontend-wiring.ts`:

```ts
export function ensureProvideImport(tree: Tree, app: string, moduleName: string, statement: string): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`);
  const current = tree.read(path, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(path, `${statement}\n${current}`);
  }
}

export function wireUseCase(
  tree: Tree,
  options: { app: string; moduleName: string; name: string; repository: string; kind: 'cmd' | 'qry' }
): void {
  const className = `${classify(options.name)}${options.kind === 'cmd' ? 'Command' : 'Query'}`;
  const repo = `${classify(options.repository)}Repository`;
  const folder = `./application/${options.name}/${options.name}.${options.kind}`;
  ensureProvideImport(tree, options.app, options.moduleName, `import { ${className} } from '${folder}';`);
  ensureProvideImport(tree, options.app, options.moduleName, `import { ${repo} } from './domain/${options.repository}.repository';`);
  addProvider(
    tree,
    options.app,
    options.moduleName,
    `{ provide: ${className}, useFactory: (${camel(options.repository)}s: ${repo}) => new ${className}(${camel(options.repository)}s), deps: [${repo}] }`
  );
}
```

Import `camel` from `names.js`. If the facade file `infrastructure/state/<module>.facade.ts` exists, Task 7 will add `wireUseCaseIntoFacade`. In this task, export a no-op-safe `wireUseCaseIntoFacade` that returns immediately when the facade file is missing.

Create command schema:

```ts
export interface AngularCommandGeneratorSchema {
  name: string;
  module: string;
  app: string;
  repository: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-command/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-command",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Use-case name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" },
    "repository": { "type": "string", "description": "Entity repository name" }
  },
  "required": ["name", "module", "app", "repository"]
}
```

Create `angular-command/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { wireUseCase, wireUseCaseIntoFacade } from '../../lib/frontend-wiring.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { AngularCommandGeneratorSchema } from './schema.js';

export default async function angularCommandGenerator(tree: Tree, schema: AngularCommandGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run angular-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.ts`);
  assertFileDoesNotExist(tree, path);
  const useCase = classify(schema.name);
  const repo = classify(schema.repository);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import { ${repo}Repository } from '../../domain/${schema.repository}.repository';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';

export interface ${useCase}Input {}

export interface ${useCase}Output {}

export class ${useCase}Command {
  constructor(private readonly ${schema.repository}s: ${repo}Repository) {}

  async exec(_input: ${useCase}Input): Promise<Result<${useCase}Output, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${useCase}Command.exec`)}
  }
}
`
  );
  wireUseCase(tree, {
    app: schema.app,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  wireUseCaseIntoFacade(tree, schema.app, schema.module, schema.name, 'cmd');
  await formatFiles(tree);
}
```

Create `angular-query/schema.d.ts`:

```ts
export interface AngularQueryGeneratorSchema {
  name: string;
  module: string;
  app: string;
  repository: string;
}
```

Create `angular-query/schema.json` by copying `angular-command/schema.json` and changing `id` to `angular-query`.

Create `plugins/nx-clean-architecture/src/generators/angular-query/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { wireUseCase, wireUseCaseIntoFacade } from '../../lib/frontend-wiring.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { AngularQueryGeneratorSchema } from './schema.js';

export default async function angularQueryGenerator(tree: Tree, schema: AngularQueryGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run angular-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'application', schema.name, `${schema.name}.qry.ts`);
  assertFileDoesNotExist(tree, path);
  const useCase = classify(schema.name);
  const repo = classify(schema.repository);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import { ${repo}Repository } from '../../domain/${schema.repository}.repository';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';

export interface ${useCase}Input {}

export interface ${useCase}Output {}

export class ${useCase}Query {
  constructor(private readonly ${schema.repository}s: ${repo}Repository) {}

  async exec(_input: ${useCase}Input): Promise<Result<${useCase}Output, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${useCase}Query.exec`)}
  }
}
`
  );
  wireUseCase(tree, {
    app: schema.app,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'qry',
  });
  wireUseCaseIntoFacade(tree, schema.app, schema.module, schema.name, 'qry');
  await formatFiles(tree);
}
```

Until Task 7 lands, implement `wireUseCaseIntoFacade` as:

```ts
export function wireUseCaseIntoFacade(
  _tree: Tree,
  _app: string,
  _moduleName: string,
  _name: string,
  _kind: 'cmd' | 'qry'
): void {}
```

Register both generators and add them to the native load list.

- [ ] **Step 4: Run the tests**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts tests/generators.test.ts
```

Expected: PASS.

---

### Task 6: Mapper and HTTP repository generators

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/angular-mapper/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-http-repository/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/frontend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: model, repository, errors, mapper, `assertClientExists`, `clientImport`
- Produces: `angular-mapper`, `angular-http-repository`

- [ ] **Step 1: Write the failing mapper and HTTP tests**

```ts
import angularMapperGenerator from '../plugins/nx-clean-architecture/src/generators/angular-mapper/generator.ts';
import angularHttpRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/angular-http-repository/generator.ts';

test('angular-mapper writes toDomain and toDto placeholders', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.ts', 'utf8') ?? '';
  assert.match(source, /export function toDomain/);
  assert.match(source, /export function toDto/);
  assert.match(source, /toDomain is not implemented/);
});

test('angular-http-repository requires mapper and client', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      angularHttpRepositoryGenerator(tree, {
        name: 'customer',
        module: 'customers',
        app: 'portal',
        client: 'customers',
      }),
    /mapper|api-client/
  );
});

test('angular-http-repository extends the abstract repository and binds the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  tree.write('packages/frontend/api-clients/customers/project.json', '{ "name": "customers-api-client" }\n');
  await angularHttpRepositoryGenerator(tree, {
    name: 'customer',
    module: 'customers',
    app: 'portal',
    client: 'customers',
  });
  const source =
    tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.ts', 'utf8') ?? '';
  assert.match(source, /export class CustomerHttpRepository extends CustomerRepository/);
  assert.match(source, /customers-api-client/);
  assert.match(source, /CustomerHttpRepository.findById is not implemented/);
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /useClass: CustomerHttpRepository/
  );
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with missing mapper and HTTP generators.

- [ ] **Step 3: Implement mapper and HTTP repository**

Create mapper `schema.d.ts` and `schema.json` with the same fields as `angular-model`.

Create `plugins/nx-clean-architecture/src/generators/angular-mapper/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { AngularMapperGeneratorSchema } from './schema.js';

export default async function angularMapperGenerator(tree: Tree, schema: AngularMapperGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(
    path,
    `import type { ${model} } from '../../domain/${schema.name}.model';

export function toDomain(_dto: { id: string }): ${model} {
  ${unimplemented('toDomain')}
}

export function toDto(_model: ${model}): { id: string } {
  ${unimplemented('toDto')}
}
`
  );
  await formatFiles(tree);
}
```

Create `angular-http-repository/schema.d.ts`:

```ts
export interface AngularHttpRepositoryGeneratorSchema {
  name: string;
  module: string;
  app: string;
  client: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-http-repository/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-http-repository",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Entity name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" },
    "client": { "type": "string", "description": "API client service name" }
  },
  "required": ["name", "module", "app", "client"]
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-http-repository/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertClientExists,
  assertFileDoesNotExist,
  assertModuleExists,
  clientImport,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { addProvider, ensureProvideImport } from '../../lib/frontend-wiring.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { AngularHttpRepositoryGeneratorSchema } from './schema.js';

export default async function angularHttpRepositoryGenerator(
  tree: Tree,
  schema: AngularHttpRepositoryGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertClientExists(tree, schema.client);
  const root = moduleRoot(schema.app, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.model.ts`),
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.http-repository.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  const resultImport = resolveResultImport(tree);
  tree.write(
    path,
    `import { inject } from '@angular/core';
import type { Result } from '${resultImport}';
import * as generatedClient from '${clientImport(schema.client)}';
import { ${model}Repository } from '../../domain/${schema.name}.repository';
import type { ${model} } from '../../domain/${schema.name}.model';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';
import { toDomain, toDto } from './${schema.name}.mapper';

void generatedClient;
void toDomain;
void toDto;

export class ${model}HttpRepository extends ${model}Repository {
  private readonly api = inject(Object);

  async findById(_id: string): Promise<Result<${model}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${model}HttpRepository.findById`)}
  }
}
`
  );
  ensureProvideImport(tree, schema.app, schema.module, `import { ${model}Repository } from './domain/${schema.name}.repository';`);
  ensureProvideImport(
    tree,
    schema.app,
    schema.module,
    `import { ${model}HttpRepository } from './infrastructure/http/${schema.name}.http-repository';`
  );
  addProvider(tree, schema.app, schema.module, `{ provide: ${model}Repository, useClass: ${model}HttpRepository }`);
  await formatFiles(tree);
}
```

`inject(Object)` is a placeholder token. GREEN replaces it with the generated API service from `--client`.

Register both generators and add them to the native load list.

- [ ] **Step 4: Run the tests**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts tests/generators.test.ts
```

Expected: PASS.

---

### Task 7: Facade generator and later use-case updates

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/angular-facade/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/frontend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: existing command and query files under `application/`
- Produces: `angular-facade`, real `wireUseCaseIntoFacade`

- [ ] **Step 1: Write the failing facade tests**

```ts
import angularFacadeGenerator from '../plugins/nx-clean-architecture/src/generators/angular-facade/generator.ts';

test('angular-facade writes readonly status and injects existing use cases', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts', 'utf8') ?? '';
  assert.match(source, /export class CustomersFacade/);
  assert.match(source, /asReadonly\(\)/);
  assert.match(source, /inject\(CreateCustomerCommand\)/);
  assert.match(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CustomersFacade/);
  assert.match(tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '', /CustomersFacade/);
});

test('a later command updates an existing facade', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts', 'utf8') ?? '',
    /inject\(CreateCustomerCommand\)/
  );
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with missing facade generator, and the later-command test fails if wiring is still a no-op.

- [ ] **Step 3: Implement facade generation and wiring**

Create `angular-facade/schema.d.ts`:

```ts
export interface AngularFacadeGeneratorSchema {
  module: string;
  app: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-facade/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-facade",
  "type": "object",
  "properties": {
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" }
  },
  "required": ["module", "app"]
}
```


Replace the Task 5 stub in `frontend-wiring.ts` with:

```ts
export function listUseCases(tree: Tree, app: string, moduleName: string): Array<{ name: string; kind: 'cmd' | 'qry' }> {
  const application = joinPathFragments(moduleRoot(app, moduleName), 'application');
  if (!tree.exists(application)) {
    return [];
  }
  const found: Array<{ name: string; kind: 'cmd' | 'qry' }> = [];
  for (const folder of tree.children(application)) {
    if (tree.exists(joinPathFragments(application, folder, `${folder}.cmd.ts`))) {
      found.push({ name: folder, kind: 'cmd' });
    }
    if (tree.exists(joinPathFragments(application, folder, `${folder}.qry.ts`))) {
      found.push({ name: folder, kind: 'qry' });
    }
  }
  return found;
}

export function renderFacade(moduleName: string, useCases: Array<{ name: string; kind: 'cmd' | 'qry' }>): string {
  const facade = `${classify(moduleName)}Facade`;
  const imports = useCases
    .map(useCase => {
      const className = `${classify(useCase.name)}${useCase.kind === 'cmd' ? 'Command' : 'Query'}`;
      return `import { ${className} } from '../../application/${useCase.name}/${useCase.name}.${useCase.kind}';`;
    })
    .join('\n');
  const fields = useCases
    .map(useCase => {
      const className = `${classify(useCase.name)}${useCase.kind === 'cmd' ? 'Command' : 'Query'}`;
      return `  private readonly ${camel(useCase.name)} = inject(${className});`;
    })
    .join('\n');
  const actions = useCases
    .map(
      useCase =>
        `  async ${camel(useCase.name)}(): Promise<void> {\n    throw new Error('${facade}.${camel(useCase.name)} is not implemented');\n  }`
    )
    .join('\n\n');
  return `import { inject, Injectable, signal } from '@angular/core';
${imports}

@Injectable()
export class ${facade} {
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');
  readonly status = this.statusState.asReadonly();
${fields}

${actions}
}
`;
}

export function wireUseCaseIntoFacade(
  tree: Tree,
  app: string,
  moduleName: string,
  _name: string,
  _kind: 'cmd' | 'qry'
): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), 'infrastructure/state', `${moduleName}.facade.ts`);
  if (!tree.exists(path)) {
    return;
  }
  tree.write(path, renderFacade(moduleName, listUseCases(tree, app, moduleName)));
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-facade/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { addProvider, ensureProvideImport, exportFromIndex, listUseCases, renderFacade } from '../../lib/frontend-wiring.js';
import { classify } from '../../lib/names.js';
import type { AngularFacadeGeneratorSchema } from './schema.js';

export default async function angularFacadeGenerator(tree: Tree, schema: AngularFacadeGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
  assertFileDoesNotExist(tree, path);
  const facade = `${classify(schema.module)}Facade`;
  tree.write(path, renderFacade(schema.module, listUseCases(tree, schema.app, schema.module)));
  ensureProvideImport(tree, schema.app, schema.module, `import { ${facade} } from './infrastructure/state/${schema.module}.facade';`);
  addProvider(tree, schema.app, schema.module, facade);
  exportFromIndex(tree, schema.app, schema.module, `export { ${facade} } from './infrastructure/state/${schema.module}.facade';`);
  await formatFiles(tree);
}
```

Import `camel` in `frontend-wiring.ts` from `./names.js`. `wireUseCaseIntoFacade` rebuilds the facade from `listUseCases` after the new use-case file exists.

Register the generator and add it to the native load list.

- [ ] **Step 4: Run the tests**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts tests/generators.test.ts
```

Expected: PASS.

---

### Task 8: Page and module UI generators

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/angular-page/{generator.ts,schema.json,schema.d.ts}`
- Create: `plugins/nx-clean-architecture/src/generators/angular-ui-component/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/frontend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `assertUiLibrariesExist`, optional module facade
- Produces: `angular-page`, `angular-ui-component`, `addAppRoute`

- [ ] **Step 1: Write the failing page and UI tests**

```ts
import angularPageGenerator from '../plugins/nx-clean-architecture/src/generators/angular-page/generator.ts';
import angularUiComponentGenerator from '../plugins/nx-clean-architecture/src/generators/angular-ui-component/generator.ts';

function seedUi(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/frontend/design-system/project.json', '{ "name": "design-system" }\n');
  tree.write('packages/frontend/ui/project.json', '{ "name": "ui" }\n');
}

test('angular-page throws when design-system or ui is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await assert.rejects(() => angularPageGenerator(tree, { name: 'create-customer', app: 'portal' }), /design-system|ui/);
});

test('angular-page writes OnPush files and a route', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await angularPageGenerator(tree, { name: 'create-customer', app: 'portal' });
  const page = tree.read('apps/portal/src/app/pages/create-customer/create-customer.page.ts', 'utf8') ?? '';
  assert.match(page, /ChangeDetectionStrategy.OnPush/);
  assert.match(tree.read('apps/portal/src/app/pages/create-customer/create-customer.page.html', 'utf8') ?? '', /i18n/);
  assert.match(tree.read('apps/portal/src/app/app.routes.ts', 'utf8') ?? '', /create-customer/);
  assert.match(tree.read('apps/portal/src/app/app.routes.ts', 'utf8') ?? '', /loadComponent/);
});

test('angular-page --module requires the facade', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () => angularPageGenerator(tree, { name: 'create-customer', app: 'portal', module: 'customers' }),
    /facade/
  );
});

test('angular-ui-component writes input/output OnPush files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularUiComponentGenerator(tree, { name: 'customer-form', module: 'customers', app: 'portal' });
  const source =
    tree.read('apps/portal/src/app/modules/customers/infrastructure/ui/customer-form/customer-form.component.ts', 'utf8') ?? '';
  assert.match(source, /ChangeDetectionStrategy.OnPush/);
  assert.match(source, /input\(/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts
```

Expected: FAIL with missing page and UI generators.

- [ ] **Step 3: Implement page and UI generators**

Add to `frontend-wiring.ts`:

```ts
export function addAppRoute(
  tree: Tree,
  app: string,
  page: string,
  moduleName?: string
): void {
  const path = joinPathFragments('apps', app, 'src/app/app.routes.ts');
  const current = tree.read(path, 'utf8') ?? '';
  if (!current.includes('export const appRoutes')) {
    throw new Error(`${path} is missing export const appRoutes`);
  }
  if (current.includes(`path: '${page}'`)) {
    throw new Error(`Route ${page} already exists`);
  }
  const load = `loadComponent: () => import('./pages/${page}/${page}.page').then(m => m.${classify(page)}Page)`;
  const providers = moduleName
    ? `, providers: [provide${classify(moduleName)}()]`
    : '';
  const route = `{ path: '${page}', ${load}${providers} }`;
  let next = current;
  if (moduleName) {
    next = `import { provide${classify(moduleName)} } from './modules/${moduleName}';\n${next}`;
  }
  if (next.includes('export const appRoutes = [];') || next.includes('export const appRoutes: Route[] = [];')) {
    next = next.replace(/export const appRoutes(?:: Route\[\])? = \[\];/, `export const appRoutes = [\n  ${route},\n];`);
  } else {
    next = next.replace(/export const appRoutes(?:: Route\[\])? = \[/, `export const appRoutes = [\n  ${route},`);
  }
  tree.write(path, next);
}
```

Create `angular-page/schema.d.ts`:

```ts
export interface AngularPageGeneratorSchema {
  name: string;
  app: string;
  module?: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-page/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-page",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Page name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "app": { "type": "string", "description": "Angular application name" },
    "module": { "type": "string", "description": "Optional Angular module name" }
  },
  "required": ["name", "app"]
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-page/generator.ts`:

```ts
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
  const injectFacade = schema.module
    ? `import { inject } from '@angular/core';
import { ${classify(schema.module)}Facade } from '../../modules/${schema.module}';
`
    : '';
  const field = schema.module
    ? `  private readonly ${schema.module} = inject(${classify(schema.module)}Facade);\n`
    : '';
  tree.write(
    joinPathFragments(dir, `${schema.name}.page.ts`),
    `import { ChangeDetectionStrategy, Component } from '@angular/core';
${injectFacade}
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
```

When `--module` is set, add `inject` to the `@angular/core` import instead of a second import line if `formatFiles` does not merge them. The unit test only checks `OnPush` for the page without `--module`.

Create `angular-ui-component/schema.d.ts`:

```ts
export interface AngularUiComponentGeneratorSchema {
  name: string;
  module: string;
  app: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-ui-component/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "angular-ui-component",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Component name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "module": { "type": "string", "description": "Angular module name" },
    "app": { "type": "string", "description": "Angular application name" }
  },
  "required": ["name", "module", "app"]
}
```

Create `plugins/nx-clean-architecture/src/generators/angular-ui-component/generator.ts`:

```ts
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
```

Neither generator writes localize polyfills.

Register both generators and add them to the native load list.

- [ ] **Step 4: Run the tests**

Run:

```sh
pnpm exec tsx --test tests/frontend-generators.test.ts tests/generators.test.ts
```

Expected: PASS.

---

### Task 9: Point skills and schema at the frontend generators

**Files:**

- Modify: `skills/frontend-engineer/SKILL.md`
- Modify: `skills/frontend-engineer/references/architecture.md`
- Modify: `skills/frontend-engineer/references/domain.md`
- Modify: `skills/frontend-engineer/references/application.md`
- Modify: `skills/frontend-engineer/references/infrastructure.md`
- Modify: `skills/frontend-engineer/references/state.md`
- Modify: `skills/frontend-engineer/references/ui.md`
- Modify: `skills/workspace-engineer/references/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `CHANGELOG.md`
- Modify: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: generator names from Tasks 3-8
- Produces: schema revision 25 and skill hard rules

- [ ] **Step 1: Update frontend-engineer SKILL.md**

Add these hard rules after the Angular 22 rule:

```markdown
- Create Angular feature artifacts only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `tools/nx-clean-architecture/package.json` is missing, report that path and pause. Do not call `@nx/angular:component` or other official Angular artifact generators for these types.
```

Keep the existing design-system, Signal Forms, localize and facade rules.

- [ ] **Step 2: Update the frontend cards**

In `architecture.md`, after the localize bullets, add:

```markdown
- A new app from the angular-application generator already has `@angular/localize`, the `@angular/localize/init` polyfill and Vitest `setupFiles`. An older app still needs that wiring by hand.
```

Add a Scaffolding section:

```markdown
## Scaffolding

Use only these commands. Pass `--app=<app>` and `--no-interactive`. If the artifact already exists, reuse it.

```sh
pnpm nx g @nx-clean-architecture/plugin:angular-module <module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-page <page> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-errors --module=<module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-model <entity> --module=<module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-repository <entity> --module=<module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-command <use-case> --module=<module> --app=<app> --repository=<entity> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-query <use-case> --module=<module> --app=<app> --repository=<entity> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-mapper <entity> --module=<module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-http-repository <entity> --module=<module> --app=<app> --client=<service> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-facade --module=<module> --app=<app> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-ui-component <component> --module=<module> --app=<app> --no-interactive
```
```

In `domain.md`, `application.md`, `infrastructure.md`, `state.md` and `ui.md`, keep rules, dependency tables and anti-examples. After the rules, add one sentence that names the matching generator. Keep the canonical snippets as the shape the generator emits.

- [ ] **Step 3: Update workspace, schema and changelog**

In `skills/workspace-engineer/references/monorepo.md`, after the scaffolding commands, add:

```markdown
`angular-application` also wires `@angular/localize`. Feature artifacts inside an Angular app belong to `frontend-engineer`.
```

In `schema.yaml`:

- Set `version: 25`.
- In the apply instruction, after the workspace scaffolding sentence, add: `If Angular feature artifacts are required, consult frontend-engineer and run the matching @nx-clean-architecture/plugin generator.`
- Keep `Frontend application tasks follow frontend-engineer artifact cards.`

In `bootstrap.md` and `feature.md`, add that Angular feature artifacts use the custom frontend generators after the app exists.

In the schema README troubleshooting table, add:

```markdown
| Angular feature scaffolding copies skill cards by hand | Run `@nx-clean-architecture/plugin:angular-<artifact>`. Consult `frontend-engineer` |
```

Update CHANGELOG tree revision to `25` and add:

```markdown
- Align `nx-clean-architecture` with schema revision `25`. The local Nx plugin generates Angular feature artifacts for `frontend-engineer`. New Angular apps wire `@angular/localize`. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
```

- [ ] **Step 4: Run guidance tests and schema validation**

Run:

```sh
node --test tests/guidance.test.mjs
openspec schema validate nx-clean-architecture
```

Expected: PASS. Schema is valid.

---

### Task 10: Smoke the frontend catalog

**Files:**

- Modify: `tests/generators.smoke.test.ts`

**Interfaces:**

- Consumes: install.sh, workspace generators, frontend generators
- Produces: smoke coverage for module, command, facade, page route and localize

- [ ] **Step 1: Extend the smoke test**

After the existing workspace generator commands and before the current assertions, add:

```ts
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
```

Import `writeFileSync` from `node:fs`.

Add assertions:

```ts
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
```

If the generated `app.routes.ts` uses a different export name than `appRoutes`, fix `addAppRoute` to the file Nx 24 actually writes and keep the smoke assertion on the page path.

- [ ] **Step 2: Run the smoke test**

Run:

```sh
pnpm exec tsx --test tests/generators.smoke.test.ts
```

Expected: PASS. The temp directory is deleted.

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
| Same plugin and invoke names | 4, 5, 6, 7, 8 |
| Eleven frontend generators | 4, 5, 6, 7, 8 |
| Localize on new apps | 3, 10 |
| Existing artifact fails | 4, 5, 6, 7, 8 |
| Composition updates only when files exist | 5, 6, 7, 8 |
| Result and client gates | 2, 4, 6 |
| UI library gate | 8 |
| TDD: no generated specs | 4-8 write no `.spec.ts` |
| Skill and schema routing | 1, 9 |
| Schema revision 25 | 1, 9 |
| Unit, guidance and smoke tests | 1, 2, 3, 9, 10 |
| No backend, primitive, docs or repair generators | no task writes them |
