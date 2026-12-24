# Backend feature generators Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let an agent create each NestJS feature artifact with one custom Nx generator command that writes canonical boilerplate and wires composition that already exists.

**Architecture:** Keep this repository a schema source, not an Nx workspace. Add `nest-*` generators to the existing `plugins/nx-clean-architecture/` plugin. Each generator writes card-shaped files on the Nx `Tree`, fails if the artifact already exists, and updates `<module>.module.ts`, `index.ts` or `app.module.ts` only when those files already exist. `backend-engineer` lists only those custom commands. Reuse `names.ts` and `resolveResultImport` from revision 25.

**Tech Stack:** Nx 24.1.1 generators, `@nx/devkit`, TypeScript, Node.js `node --test`, `tsx`, OpenSpec schema YAML.

## Global Constraints

- Success criterion: one custom generator command leaves the artifact in the card shape and wired into composition that already exists. Business rules stay with the agent after a red test.
- Scope is NestJS feature artifacts only: module, entity, value object, errors plus HTTP failure mapper, domain repository, command, query, controller plus DTO, ORM entity, persistence mapper, MikroORM repository, event payload, event publisher, event consumer.
- Invoke with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- Plugin package name is `@nx-clean-architecture/plugin`. Source lives in `plugins/nx-clean-architecture/`. Consumer path is `tools/nx-clean-architecture/`.
- Official Nest generators are forbidden for these artifact types. If the plugin is missing, pause and reinstall the schema. Do not call `@nestjs/schematics` or `@nx/nest:resource`.
- If the artifact already exists, the generator throws and changes no files.
- Generators write implementation only. They do not write `.spec.ts` files. Placeholder bodies throw `Error('<symbol> is not implemented')`.
- Result imports come from an existing shared package. Prefer `packages/shared/arch` when it exports `Result`. Do not create `packages/shared/result`. Reuse `resolveResultImport` from `plugins/nx-clean-architecture/src/lib/frontend.ts`.
- Event generators do not inspect or add Redis.
- `nest-errors` also writes `infrastructure/http/<module>.failure.ts`. `nest-controller` fails unless that file exists.
- Skills still inspect NestJS 12 and MikroORM 7. Generators assume Nx 24 and current majors.
- `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs` or `bin/archive-change.mjs`.
- Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-backend-generators-design.md`.

## File map

Create:

- `plugins/nx-clean-architecture/src/lib/backend.ts`
- `plugins/nx-clean-architecture/src/lib/backend-wiring.ts`
- `plugins/nx-clean-architecture/src/generators/nest-module/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-entity/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-value-object/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-errors/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-repository/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-command/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-query/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-controller/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-orm-entity/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-mapper/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-event/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-event-publisher/{generator.ts,schema.json,schema.d.ts}`
- `plugins/nx-clean-architecture/src/generators/nest-event-consumer/{generator.ts,schema.json,schema.d.ts}`
- `tests/backend-generators.test.ts`

Modify:

- `package.json`
- `plugins/nx-clean-architecture/generators.json`
- `tests/generators.test.ts`
- `tests/generators.smoke.test.ts`
- `tests/guidance.test.mjs`
- `skills/backend-engineer/SKILL.md`
- `skills/backend-engineer/references/microservices.md`
- `skills/backend-engineer/references/domain.md`
- `skills/backend-engineer/references/application.md`
- `skills/backend-engineer/references/http.md`
- `skills/backend-engineer/references/persistence.md`
- `skills/backend-engineer/references/module.md`
- `skills/backend-engineer/references/events.md`
- `skills/workspace-engineer/references/monorepo.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`

Keep `tests/guidance.test.mjs` asserting NestJS 12, MikroORM 7, `CreateCustomerCommand`, `@ApiTags` and `toDomain` on the backend skill cards. After the skill points at generators, also assert the custom backend generator commands.

Unit tests import plugin TypeScript with `.ts` paths, matching `tests/frontend-generators.test.ts`. Generator source imports use `.js` specifiers.

---

### Task 1: Fail guidance tests for backend generators and schema 26

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `package.json`

**Interfaces:**

- Consumes: current `backend-engineer/SKILL.md` and `schema.yaml` `version: 25`
- Produces: failing assertions for custom backend generator commands and `version: 26`

- [ ] **Step 1: Point the test script at the new unit file**

In `package.json`, replace the `test` script with:

```json
"test": "node --test && node --import tsx --test tests/generators.test.ts tests/frontend-generators.test.ts tests/backend-generators.test.ts tests/generators.smoke.test.ts"
```

- [ ] **Step 2: Update guidance assertions**

In `tests/guidance.test.mjs`, after:

```js
  assert.match(backendSkill, /NestJS 12/);
  assert.match(backendSkill, /MikroORM 7/);
  assert.match(backendSkill, /pause/);
```

add:

```js
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-module/);
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-controller/);
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-command/);
  assert.match(backendSkill, /tools\/nx-clean-architecture\/package.json/);
  assert.doesNotMatch(backendSkill, /pnpm nx g @nx\/nest:resource/);
```

Replace:

```js
  assert.match(schemaYaml, /^version: 25$/m);
```

with:

```js
  assert.match(schemaYaml, /^version: 26$/m);
```

- [ ] **Step 3: Run guidance tests to verify they fail**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL. `backendSkill` does not match the custom generator commands, and `schema.yaml` is still `version: 25`.

---

### Task 2: Backend path and guard helpers

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/backend.ts`
- Create: `tests/backend-generators.test.ts`

**Interfaces:**

- Consumes: Nx `Tree`; `assertFileDoesNotExist` from `frontend.ts`
- Produces:
  - `serviceRoot(service: string): string`
  - `nestModuleRoot(service: string, moduleName: string): string`
  - `appModulePath(tree: Tree, service: string): string | undefined`
  - `assertServiceExists(tree: Tree, service: string): void`
  - `assertNestModuleExists(tree: Tree, service: string, moduleName: string): void`

- [ ] **Step 1: Write the failing helper tests**

Create `tests/backend-generators.test.ts`:

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { assertNestModuleExists, assertServiceExists, appModulePath } from '../plugins/nx-clean-architecture/src/lib/backend.ts';

test('assertServiceExists throws when the Nest service is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertServiceExists(tree, 'customers'), /nest-service/);
});

test('assertNestModuleExists throws when <module>.module.ts is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  assert.throws(() => assertNestModuleExists(tree, 'customers', 'customers'), /nest-module/);
});

test('appModulePath prefers src/app/app.module.ts when that nested file exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/src/app/app.module.ts', 'export class AppModule {}\n');
  tree.write('microservices/customers/src/app.module.ts', 'export class AppModule {}\n');
  assert.equal(appModulePath(tree, 'customers'), 'microservices/customers/src/app/app.module.ts');
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing `backend.ts`.

- [ ] **Step 3: Write the helpers**

Create `plugins/nx-clean-architecture/src/lib/backend.ts`:

```ts
import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function serviceRoot(service: string): string {
  return joinPathFragments('microservices', service);
}

export function nestModuleRoot(service: string, moduleName: string): string {
  return joinPathFragments(serviceRoot(service), 'src/modules', moduleName);
}

export function appModulePath(tree: Tree, service: string): string | undefined {
  const nested = joinPathFragments(serviceRoot(service), 'src/app/app.module.ts');
  if (tree.exists(nested)) {
    return nested;
  }
  const flat = joinPathFragments(serviceRoot(service), 'src/app.module.ts');
  return tree.exists(flat) ? flat : undefined;
}

export function assertServiceExists(tree: Tree, service: string): void {
  if (!tree.exists(joinPathFragments(serviceRoot(service), 'project.json'))) {
    throw new Error(`Nest service ${service} does not exist. Run nest-service.`);
  }
}

export function assertNestModuleExists(tree: Tree, service: string, moduleName: string): void {
  assertServiceExists(tree, service);
  if (!tree.exists(joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`))) {
    throw new Error(`Module ${moduleName} does not exist. Run nest-module.`);
  }
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 3: nest-module and app.module wiring

**Files:**

- Create: `plugins/nx-clean-architecture/src/lib/backend-wiring.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-module/{generator.ts,schema.json,schema.d.ts}`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `assertServiceExists`, `nestModuleRoot`, `appModulePath`, `assertFileDoesNotExist`
- Produces:
  - `writeNestModuleShell(tree, service, moduleName)`
  - `exportFromNestIndex(tree, service, moduleName, statement)`
  - `registerNestModule(tree, service, moduleName)`
  - `nestModuleGenerator`

- [ ] **Step 1: Write the failing nest-module tests**

Append to `tests/backend-generators.test.ts`:

```ts
import nestModuleGenerator from '../plugins/nx-clean-architecture/src/generators/nest-module/generator.ts';

function seedService(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  tree.write(
    'microservices/customers/src/app.module.ts',
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
  );
}

test('nest-module writes module shell and registers app.module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /controllers: \[\]/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/index.ts', 'utf8') ?? '',
    /CustomersModule/
  );
  assert.match(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /CustomersModule/);
});

test('nest-module throws when the module already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  tree.write('microservices/customers/src/modules/customers/customers.module.ts', 'export class CustomersModule {}\n');
  await assert.rejects(() => nestModuleGenerator(tree, { name: 'customers', service: 'customers' }), /already exists/);
});
```

In `tests/generators.test.ts`, add `'nest-module'` to the native TypeScript load list after `'angular-ui-component'`.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing nest-module generator.

- [ ] **Step 3: Implement wiring, generator and plugin registration**

Create `plugins/nx-clean-architecture/src/lib/backend-wiring.ts`:

```ts
import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { camel, classify } from './names.js';
import { appModulePath, nestModuleRoot } from './backend.js';

export function writeNestModuleShell(tree: Tree, service: string, moduleName: string): void {
  const root = nestModuleRoot(service, moduleName);
  const symbol = `${classify(moduleName)}Module`;
  tree.write(
    joinPathFragments(root, `${moduleName}.module.ts`),
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class ${symbol} {}
`
  );
  tree.write(joinPathFragments(root, 'index.ts'), `export { ${symbol} } from './${moduleName}.module';\n`);
}

export function exportFromNestIndex(tree: Tree, service: string, moduleName: string, statement: string): void {
  const index = joinPathFragments(nestModuleRoot(service, moduleName), 'index.ts');
  const current = tree.read(index, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(index, `${current}${statement}\n`);
  }
}

function addNamedImport(source: string, clause: string): string {
  return source.includes(clause) ? source : `${clause}\n${source}`;
}

function addToArray(source: string, key: 'imports' | 'controllers' | 'providers', item: string): string {
  if (source.includes(item) && source.includes(`${key}:`)) {
    const block = source.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`));
    if (block?.[1].includes(item)) {
      return source;
    }
  }
  if (source.includes(`${key}: []`)) {
    return source.replace(`${key}: []`, `${key}: [${item}]`);
  }
  return source.replace(new RegExp(`${key}:\\s*\\[`), `${key}: [${item}, `);
}

export function registerNestModule(tree: Tree, service: string, moduleName: string): void {
  const path = appModulePath(tree, service);
  if (!path) {
    return;
  }
  const symbol = `${classify(moduleName)}Module`;
  const nested = path.endsWith('src/app/app.module.ts');
  const from = nested ? `../modules/${moduleName}` : `./modules/${moduleName}`;
  let current = tree.read(path, 'utf8') ?? '';
  current = addNamedImport(current, `import { ${symbol} } from '${from}';`);
  tree.write(path, addToArray(current, 'imports', symbol));
}

export function ensureModuleImport(tree: Tree, service: string, moduleName: string, statement: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) {
    return;
  }
  const current = tree.read(path, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(path, `${statement}\n${current}`);
  }
}

export function addModuleController(tree: Tree, service: string, moduleName: string, controller: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) {
    return;
  }
  tree.write(path, addToArray(tree.read(path, 'utf8') ?? '', 'controllers', controller));
}

export function addModuleProvider(tree: Tree, service: string, moduleName: string, providerLiteral: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) {
    return;
  }
  tree.write(path, addToArray(tree.read(path, 'utf8') ?? '', 'providers', providerLiteral));
}

export function addModuleImportItem(tree: Tree, service: string, moduleName: string, item: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) {
    return;
  }
  tree.write(path, addToArray(tree.read(path, 'utf8') ?? '', 'imports', item));
}

export function wireNestUseCase(
  tree: Tree,
  options: { service: string; moduleName: string; name: string; repository: string; kind: 'cmd' | 'qry' }
): void {
  const className = `${classify(options.name)}${options.kind === 'cmd' ? 'Command' : 'Query'}`;
  const repo = `${classify(options.repository)}Repository`;
  const folder = `./application/${options.name}/${options.name}.${options.kind}`;
  ensureModuleImport(tree, options.service, options.moduleName, `import { ${className} } from '${folder}';`);
  ensureModuleImport(
    tree,
    options.service,
    options.moduleName,
    `import { ${repo} } from './domain/${options.repository}.repository';`
  );
  addModuleProvider(
    tree,
    options.service,
    options.moduleName,
    `{ provide: ${className}, useFactory: (${camel(options.repository)}s: ${repo}) => new ${className}(${camel(options.repository)}s), inject: [${repo}] }`
  );
}

export function resolveUseCase(
  tree: Tree,
  service: string,
  moduleName: string,
  useCase: string
): { kind: 'cmd' | 'qry'; className: string; importPath: string } {
  const root = nestModuleRoot(service, moduleName);
  const cmd = joinPathFragments(root, 'application', useCase, `${useCase}.cmd.ts`);
  const qry = joinPathFragments(root, 'application', useCase, `${useCase}.qry.ts`);
  const hasCmd = tree.exists(cmd);
  const hasQry = tree.exists(qry);
  if (hasCmd && hasQry) {
    throw new Error(`Use case ${useCase} matches both a command and a query`);
  }
  if (hasCmd) {
    return {
      kind: 'cmd',
      className: `${classify(useCase)}Command`,
      importPath: `../../../application/${useCase}/${useCase}.cmd`,
    };
  }
  if (hasQry) {
    return {
      kind: 'qry',
      className: `${classify(useCase)}Query`,
      importPath: `../../../application/${useCase}/${useCase}.qry`,
    };
  }
  throw new Error(`Use case ${useCase} is missing. Run nest-command or nest-query.`);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-module/schema.d.ts`:

```ts
export interface NestModuleGeneratorSchema {
  name: string;
  service: string;
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-module/schema.json`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "nest-module",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Module name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "service": { "type": "string", "description": "Nest service name" }
  },
  "required": ["name", "service"]
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-module/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, nestModuleRoot } from '../../lib/backend.js';
import { registerNestModule, writeNestModuleShell } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import type { NestModuleGeneratorSchema } from './schema.js';

export default async function nestModuleGenerator(tree: Tree, schema: NestModuleGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  assertFileDoesNotExist(tree, joinPathFragments(nestModuleRoot(schema.service, schema.name), `${schema.name}.module.ts`));
  writeNestModuleShell(tree, schema.service, schema.name);
  registerNestModule(tree, schema.service, schema.name);
  await formatFiles(tree);
}
```

In `plugins/nx-clean-architecture/generators.json`, add after `"angular-ui-component"`:

```json
    "nest-module": {
      "factory": "./src/generators/nest-module/generator",
      "schema": "./src/generators/nest-module/schema.json",
      "description": "Create a Nest feature module shell"
    }
```

Keep valid JSON commas.

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 4: Entity, value object, errors and domain repository

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/nest-entity/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-value-object/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-errors/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-repository/**`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: nest-module shell, `resolveResultImport`, `moduleErrorType`, `unimplemented`
- Produces: `nestEntityGenerator`, `nestValueObjectGenerator`, `nestErrorsGenerator`, `nestRepositoryGenerator`

- [ ] **Step 1: Write the failing domain tests**

Append to `tests/backend-generators.test.ts`:

```ts
import nestEntityGenerator from '../plugins/nx-clean-architecture/src/generators/nest-entity/generator.ts';
import nestValueObjectGenerator from '../plugins/nx-clean-architecture/src/generators/nest-value-object/generator.ts';
import nestErrorsGenerator from '../plugins/nx-clean-architecture/src/generators/nest-errors/generator.ts';
import nestRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/nest-repository/generator.ts';

function seedResult(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write(
    'packages/shared/arch/src/index.ts',
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
}

async function seedModule(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
}

test('nest-entity writes a Customer class and exports it', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(tree.read('microservices/customers/src/modules/customers/domain/customer.ts', 'utf8') ?? '', /Customer.create is not implemented/);
  assert.match(tree.read('microservices/customers/src/modules/customers/index.ts', 'utf8') ?? '', /Customer/);
});

test('nest-value-object writes create placeholder', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestValueObjectGenerator(tree, { name: 'customer-name', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/domain/customer-name.vo.ts', 'utf8') ?? '',
    /CustomerName.create is not implemented/
  );
});

test('nest-errors writes errors and HTTP failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  assert.match(tree.read('microservices/customers/src/modules/customers/domain/customers.errors.ts', 'utf8') ?? '', /CustomersError/);
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts', 'utf8') ?? '',
    /mapCustomersFailure is not implemented/
  );
});

test('nest-repository requires entity, errors and Result', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await assert.rejects(
    () => nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|errors|Result/
  );
});

test('nest-repository writes findById and save', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source = tree.read('microservices/customers/src/modules/customers/domain/customer.repository.ts', 'utf8') ?? '';
  assert.match(source, /abstract findById/);
  assert.match(source, /abstract save/);
  assert.match(source, /@smoke\/arch/);
});
```

Add `'nest-entity'`, `'nest-value-object'`, `'nest-errors'` and `'nest-repository'` to the native load list in `tests/generators.test.ts`.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing domain generators.

- [ ] **Step 3: Implement the four generators**

Shared module schema for entity, value object and repository:

`schema.d.ts`:

```ts
export interface NestEntityGeneratorSchema {
  name: string;
  module: string;
  service: string;
}
```

Use the same fields for `NestValueObjectGeneratorSchema` and `NestRepositoryGeneratorSchema`.

`schema.json` for `nest-entity`. Copy the same JSON to `nest-value-object/schema.json` and `nest-repository/schema.json`, changing only `"id"` to `"nest-value-object"` and `"nest-repository"`:

```json
{
  "$schema": "https://json-schema.org/schema",
  "cli": "nx",
  "id": "nest-entity",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Artifact name",
      "$default": { "$source": "argv", "index": 0 }
    },
    "module": { "type": "string", "description": "Nest module name" },
    "service": { "type": "string", "description": "Nest service name" }
  },
  "required": ["name", "module", "service"]
}
```

`nest-errors/schema.d.ts`:

```ts
export interface NestErrorsGeneratorSchema {
  module: string;
  service: string;
}
```

`nest-errors/schema.json` requires `module` and `service` and has no positional `name`.

Create `plugins/nx-clean-architecture/src/generators/nest-entity/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestEntityGeneratorSchema } from './schema.js';

export default async function nestEntityGenerator(tree: Tree, schema: NestEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `export class ${entity} {
  private constructor(readonly id: string) {}

  static create(_id: string): ${entity} {
    ${unimplemented(`${entity}.create`)}
  }
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export { ${entity} } from './domain/${schema.name}';`);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-value-object/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestValueObjectGeneratorSchema } from './schema.js';

export default async function nestValueObjectGenerator(tree: Tree, schema: NestValueObjectGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.vo.ts`);
  assertFileDoesNotExist(tree, path);
  const valueObject = classify(schema.name);
  tree.write(
    path,
    `export class ${valueObject} {
  private constructor(readonly value: string) {}

  static create(_value: string): ${valueObject} {
    ${unimplemented(`${valueObject}.create`)}
  }
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export { ${valueObject} } from './domain/${schema.name}.vo';`);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-errors/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestErrorsGeneratorSchema } from './schema.js';

export default async function nestErrorsGenerator(tree: Tree, schema: NestErrorsGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  const failurePath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  assertFileDoesNotExist(tree, errorsPath);
  assertFileDoesNotExist(tree, failurePath);
  const errorType = moduleErrorType(schema.module);
  const mapper = `map${classify(schema.module)}Failure`;
  tree.write(errorsPath, `export type ${errorType} = { readonly code: 'unexpected' };\n`);
  tree.write(
    failurePath,
    `import type { ${errorType} } from '../../domain/${schema.module}.errors';

export function ${mapper}(_error: ${errorType}): never {
  ${unimplemented(mapper)}
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export type { ${errorType} } from './domain/${schema.module}.errors';`);
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-repository/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType } from '../../lib/names.js';
import type { NestRepositoryGeneratorSchema } from './schema.js';

export default async function nestRepositoryGenerator(tree: Tree, schema: NestRepositoryGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run nest-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import type { ${entity} } from './${schema.name}';
import type { ${moduleErrorType(schema.module)} } from './${schema.module}.errors';

export abstract class ${entity}Repository {
  abstract findById(id: string): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>>;
  abstract save(entity: ${entity}): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>>;
}
`
  );
  await formatFiles(tree);
}
```

Register the four generators in `generators.json` with the same factory/schema pattern as `nest-module`.

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 5: Command and query generators with module wiring

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/nest-command/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-query/**`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `wireNestUseCase`, domain repository, errors, Result
- Produces: `nestCommandGenerator`, `nestQueryGenerator`

- [ ] **Step 1: Write the failing use-case tests**

Append to `tests/backend-generators.test.ts`:

```ts
import nestCommandGenerator from '../plugins/nx-clean-architecture/src/generators/nest-command/generator.ts';
import nestQueryGenerator from '../plugins/nx-clean-architecture/src/generators/nest-query/generator.ts';

async function seedDomain(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  await seedModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
}

test('nest-command writes exec boilerplate and registers the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts', 'utf8') ?? '',
    /CreateCustomerCommand.exec is not implemented/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /useFactory: \(customers: CustomerRepository\)/
  );
});

test('nest-command throws when the repository is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  seedResult(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await assert.rejects(
    () =>
      nestCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        repository: 'customer',
      }),
    /customer.repository.ts/
  );
});

test('nest-query writes a qry file', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts', 'utf8') ?? '',
    /GetCustomerByIdQuery/
  );
});
```

Add `'nest-command'` and `'nest-query'` to the native load list.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing command and query generators.

- [ ] **Step 3: Implement command and query**

`schema.d.ts` for command:

```ts
export interface NestCommandGeneratorSchema {
  name: string;
  module: string;
  service: string;
  repository: string;
}
```

Use the same fields for query. `schema.json` requires those four fields and takes `name` from argv index 0.

Create `plugins/nx-clean-architecture/src/generators/nest-command/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { wireNestUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestCommandGeneratorSchema } from './schema.js';

export default async function nestCommandGenerator(tree: Tree, schema: NestCommandGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run nest-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run nest-errors.`);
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
  wireNestUseCase(tree, {
    service: schema.service,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-query/generator.ts` with the same body, writing `${schema.name}.qry.ts`, class `${useCase}Query`, `kind: 'qry'`.

Register both generators in `generators.json`.

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 6: Controller generator

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/nest-controller/**`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: `resolveUseCase`, failure mapper, command or query
- Produces: `nestControllerGenerator`

- [ ] **Step 1: Write the failing controller tests**

Append:

```ts
import nestControllerGenerator from '../plugins/nx-clean-architecture/src/generators/nest-controller/generator.ts';

test('nest-controller requires the use case and failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      nestControllerGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        useCase: 'create-customer',
      }),
    /create-customer|failure/
  );
});

test('nest-controller writes ApiTags, DTOs and registers the controller', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestControllerGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  const controller =
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.ts',
      'utf8'
    ) ?? '';
  assert.match(controller, /@ApiTags\('customers'\)/);
  assert.match(controller, /mapCustomersFailure/);
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.dto.ts',
      'utf8'
    ) ?? '',
    /CreateCustomerRequestDto/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /CreateCustomerController/
  );
});
```

Add `'nest-controller'` to the native load list.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing controller generator.

- [ ] **Step 3: Implement nest-controller**

`schema.d.ts`:

```ts
export interface NestControllerGeneratorSchema {
  name: string;
  module: string;
  service: string;
  useCase: string;
}
```

`schema.json` requires those four fields.

Create `plugins/nx-clean-architecture/src/generators/nest-controller/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleController, ensureModuleImport, resolveUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { camel, classify } from '../../lib/names.js';
import type { NestControllerGeneratorSchema } from './schema.js';

export default async function nestControllerGenerator(tree: Tree, schema: NestControllerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const failure = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  if (!tree.exists(failure)) {
    throw new Error(`${failure} is missing. Run nest-errors.`);
  }
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase);
  const dir = joinPathFragments(root, 'infrastructure/http', schema.name);
  const controllerPath = joinPathFragments(dir, `${schema.name}.controller.ts`);
  const dtoPath = joinPathFragments(dir, `${schema.name}.dto.ts`);
  assertFileDoesNotExist(tree, controllerPath);
  assertFileDoesNotExist(tree, dtoPath);
  const controller = `${classify(schema.name)}Controller`;
  const request = `${classify(schema.name)}RequestDto`;
  const response = `${classify(schema.name)}ResponseDto`;
  const mapper = `map${classify(schema.module)}Failure`;
  tree.write(
    dtoPath,
    `import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ${request} {
  @ApiProperty()
  @IsString()
  name!: string;
}

export class ${response} {
  @ApiProperty()
  id!: string;
}
`
  );
  tree.write(
    controllerPath,
    `import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ${useCase.className} } from '${useCase.importPath}';
import { ${mapper} } from '../${schema.module}.failure';
import { ${request}, ${response} } from './${schema.name}.dto';

@ApiTags('${schema.module}')
@Controller('${schema.module}')
export class ${controller} {
  constructor(private readonly ${camel(schema.useCase)}: ${useCase.className}) {}

  @Post()
  async handle(@Body() body: ${request}): Promise<${response}> {
    const result = await this.${camel(schema.useCase)}.exec({ name: body.name });
    if (!result.ok) {
      throw ${mapper}(result.error);
    }
    return { id: result.value.id };
  }
}
`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${controller} } from './infrastructure/http/${schema.name}/${schema.name}.controller';`
  );
  addModuleController(tree, schema.service, schema.module, controller);
  await formatFiles(tree);
}
```

`resolveUseCase` currently returns `../../../application/...`, which is correct from `infrastructure/http/<name>/`. Register `nest-controller` in `generators.json`.

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 7: ORM entity, persistence mapper and MikroORM repository

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/nest-orm-entity/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-mapper/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/**`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: domain entity, repository, mapper, errors, Result
- Produces: `nestOrmEntityGenerator`, `nestMapperGenerator`, `nestMikroOrmRepositoryGenerator`

- [ ] **Step 1: Write the failing persistence tests**

Append:

```ts
import nestOrmEntityGenerator from '../plugins/nx-clean-architecture/src/generators/nest-orm-entity/generator.ts';
import nestMapperGenerator from '../plugins/nx-clean-architecture/src/generators/nest-mapper/generator.ts';
import nestMikroOrmRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/generator.ts';

test('nest-orm-entity requires the domain entity and uses legacy decorators', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await assert.rejects(
    () => nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|nest-entity/
  );
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.orm-entity.ts', 'utf8') ?? '',
    /@mikro-orm\/decorators\/legacy/
  );
});

test('nest-mapper requires domain and ORM entities', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await assert.rejects(
    () => nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /orm-entity/
  );
});

test('nest-mikro-orm-repository extends the abstract repository and binds the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMikroOrmRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source =
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.ts',
      'utf8'
    ) ?? '';
  assert.match(source, /export class CustomerMikroOrmRepository extends CustomerRepository/);
  assert.match(source, /CustomerMikroOrmRepository.findById is not implemented/);
  const moduleFile = tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '';
  assert.match(moduleFile, /useClass: CustomerMikroOrmRepository/);
  assert.match(moduleFile, /MikroOrmModule.forFeature/);
});
```

Add the three generator names to the native load list.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing persistence generators.

- [ ] **Step 3: Implement the persistence generators**

Create `schema.d.ts` and `schema.json` for `nest-orm-entity`, `nest-mapper` and `nest-mikro-orm-repository` with fields `name`, `module` and `service`, matching `nest-entity` except for the interface name and `"id"`.

Create `plugins/nx-clean-architecture/src/generators/nest-orm-entity/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleImportItem, ensureModuleImport } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify } from '../../lib/names.js';
import type { NestOrmEntityGeneratorSchema } from './schema.js';

export default async function nestOrmEntityGenerator(tree: Tree, schema: NestOrmEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class ${entity}OrmEntity {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
`
  );
  const repoPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  if (tree.exists(repoPath)) {
    ensureModuleImport(tree, schema.service, schema.module, `import { MikroOrmModule } from '@mikro-orm/nestjs';`);
    ensureModuleImport(
      tree,
      schema.service,
      schema.module,
      `import { ${entity}OrmEntity } from './infrastructure/persistence/${schema.name}.orm-entity';`
    );
    addModuleImportItem(tree, schema.service, schema.module, `MikroOrmModule.forFeature([${entity}OrmEntity])`);
  }
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-mapper/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestMapperGeneratorSchema } from './schema.js';

export default async function nestMapperGenerator(tree: Tree, schema: NestMapperGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { ${entity} } from '../../domain/${schema.name}';
import { ${entity}OrmEntity } from './${schema.name}.orm-entity';

export function toDomain(_entity: ${entity}OrmEntity): ${entity} {
  ${unimplemented('toDomain')}
}

export function toPersistence(_entity: ${entity}): ${entity}OrmEntity {
  ${unimplemented('toPersistence')}
}
`
  );
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleImportItem, addModuleProvider, ensureModuleImport } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestMikroOrmRepositoryGeneratorSchema } from './schema.js';

export default async function nestMikroOrmRepositoryGenerator(
  tree: Tree,
  schema: NestMikroOrmRepositoryGeneratorSchema
) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '${resultImport}';
import { ${entity} } from '../../domain/${schema.name}';
import { ${entity}Repository } from '../../domain/${schema.name}.repository';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';
import { ${entity}OrmEntity } from './${schema.name}.orm-entity';
import { toDomain, toPersistence } from './${schema.name}.mapper';

void ${entity}OrmEntity;
void toDomain;
void toPersistence;

export class ${entity}MikroOrmRepository extends ${entity}Repository {
  constructor(private readonly em: EntityManager) {}

  async findById(_id: string): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${entity}MikroOrmRepository.findById`)}
  }

  async save(_entity: ${entity}): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${entity}MikroOrmRepository.save`)}
  }
}
`
  );
  ensureModuleImport(tree, schema.service, schema.module, `import { MikroOrmModule } from '@mikro-orm/nestjs';`);
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}Repository } from './domain/${schema.name}.repository';`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}OrmEntity } from './infrastructure/persistence/${schema.name}.orm-entity';`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}MikroOrmRepository } from './infrastructure/persistence/${schema.name}.mikro-orm-repository';`
  );
  addModuleImportItem(tree, schema.service, schema.module, `MikroOrmModule.forFeature([${entity}OrmEntity])`);
  addModuleProvider(
    tree,
    schema.service,
    schema.module,
    `{ provide: ${entity}Repository, useClass: ${entity}MikroOrmRepository }`
  );
  await formatFiles(tree);
}
```

Register the three generators in `generators.json`.

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 8: Event payload, publisher and consumer

**Files:**

- Create: `plugins/nx-clean-architecture/src/generators/nest-event/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-event-publisher/**`
- Create: `plugins/nx-clean-architecture/src/generators/nest-event-consumer/**`
- Modify: `plugins/nx-clean-architecture/generators.json`
- Modify: `tests/backend-generators.test.ts`
- Modify: `tests/generators.test.ts`

**Interfaces:**

- Consumes: service existence; consumer requires `resolveUseCase`
- Produces: `nestEventGenerator`, `nestEventPublisherGenerator`, `nestEventConsumerGenerator`

- [ ] **Step 1: Write the failing event tests**

Append:

```ts
import nestEventGenerator from '../plugins/nx-clean-architecture/src/generators/nest-event/generator.ts';
import nestEventPublisherGenerator from '../plugins/nx-clean-architecture/src/generators/nest-event-publisher/generator.ts';
import nestEventConsumerGenerator from '../plugins/nx-clean-architecture/src/generators/nest-event-consumer/generator.ts';

test('nest-event writes a versioned payload without a module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestEventGenerator(tree, { name: 'customer-created', service: 'customers' });
  const source = tree.read('microservices/customers/src/core/events/customer-created.event.ts', 'utf8') ?? '';
  assert.match(source, /version: 1/);
  assert.match(source, /customer-created/);
});

test('nest-event-publisher writes a publish placeholder', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEventPublisherGenerator(tree, { name: 'customer-created', module: 'customers', service: 'customers' });
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.publisher.ts',
      'utf8'
    ) ?? '',
    /CustomerCreatedPublisher.publish is not implemented/
  );
});

test('nest-event-consumer requires the use case', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      nestEventConsumerGenerator(tree, {
        name: 'customer-created',
        module: 'customers',
        service: 'customers',
        useCase: 'sync-customer',
      }),
    /sync-customer|nest-command/
  );
});
```

Add the three names to the native load list.

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: FAIL with missing event generators.

- [ ] **Step 3: Implement the event generators**

`nest-event` schema requires `name` and `service`. Publisher requires `name`, `module`, `service`. Consumer requires those plus `useCase`.

Create `plugins/nx-clean-architecture/src/generators/nest-event/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify } from '../../lib/names.js';
import type { NestEventGeneratorSchema } from './schema.js';

export default async function nestEventGenerator(tree: Tree, schema: NestEventGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const path = joinPathFragments(serviceRoot(schema.service), 'src/core/events', `${schema.name}.event.ts`);
  assertFileDoesNotExist(tree, path);
  const event = `${classify(schema.name)}Event`;
  tree.write(
    path,
    `export interface ${event} {
  readonly name: '${schema.name}';
  readonly version: 1;
  readonly id: string;
}
`
  );
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-event-publisher/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestEventPublisherGeneratorSchema } from './schema.js';

export default async function nestEventPublisherGenerator(tree: Tree, schema: NestEventPublisherGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.publisher.ts`
  );
  assertFileDoesNotExist(tree, path);
  const publisher = `${classify(schema.name)}Publisher`;
  tree.write(
    path,
    `export class ${publisher} {
  async publish(_payload: { id: string }): Promise<void> {
    ${unimplemented(`${publisher}.publish`)}
  }
}
`
  );
  await formatFiles(tree);
}
```

Create `plugins/nx-clean-architecture/src/generators/nest-event-consumer/generator.ts`:

```ts
import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { resolveUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { camel, classify } from '../../lib/names.js';
import type { NestEventConsumerGeneratorSchema } from './schema.js';

export default async function nestEventConsumerGenerator(tree: Tree, schema: NestEventConsumerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.consumer.ts`
  );
  assertFileDoesNotExist(tree, path);
  const consumer = `${classify(schema.name)}Consumer`;
  const useCaseImport = useCase.importPath.replace('../../../application', '../../application');
  tree.write(
    path,
    `import { ${useCase.className} } from '${useCaseImport}';

export class ${consumer} {
  constructor(private readonly ${camel(schema.useCase)}: ${useCase.className}) {}

  async handle(event: { version: number; id: string }): Promise<void> {
    if (event.version !== 1) {
      throw new Error('Unsupported ${schema.name} version');
    }
    await this.${camel(schema.useCase)}.exec({ id: event.id });
  }
}
`
  );
  await formatFiles(tree);
}
```

The consumer `resolveUseCase` path is written for controllers. The replacement above points the same use-case file from `infrastructure/events/`. If `resolveUseCase` throws, the consumer generator throws. Register the three generators.

Add a passing consumer test after the command exists:

```ts
test('nest-event-consumer invokes the existing use case', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestEventConsumerGenerator(tree, {
    name: 'customer-created',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.ts',
      'utf8'
    ) ?? '',
    /CreateCustomerCommand/
  );
});
```

- [ ] **Step 4: Run the tests to verify they pass**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

---

### Task 9: Point skills and schema at the backend generators

**Files:**

- Modify: `skills/backend-engineer/SKILL.md`
- Modify: `skills/backend-engineer/references/microservices.md`
- Modify: `skills/backend-engineer/references/domain.md`
- Modify: `skills/backend-engineer/references/application.md`
- Modify: `skills/backend-engineer/references/http.md`
- Modify: `skills/backend-engineer/references/persistence.md`
- Modify: `skills/backend-engineer/references/module.md`
- Modify: `skills/backend-engineer/references/events.md`
- Modify: `skills/workspace-engineer/references/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `CHANGELOG.md`

**Interfaces:**

- Consumes: Task 1 failing guidance assertions
- Produces: schema revision `26` and skill text that names only custom generators

- [ ] **Step 1: Update backend-engineer hard rules**

In `skills/backend-engineer/SKILL.md`, after the NestJS 12 rule, add:

```md
- Create Nest feature artifacts only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `tools/nx-clean-architecture/package.json` is missing, report that path and pause. Do not call `@nestjs/schematics`, `@nx/nest:resource` or other official Nest artifact generators for these types.
- Use `pnpm nx g @nx-clean-architecture/plugin:nest-module`, `pnpm nx g @nx-clean-architecture/plugin:nest-controller` and `pnpm nx g @nx-clean-architecture/plugin:nest-command` with `--service=<service>` and `--no-interactive`. The full catalog is in [references/microservices.md](references/microservices.md).
```

- [ ] **Step 2: Point the cards at generators and keep the snippets**

Add one routing sentence to each card, without deleting the canonical snippets or anti-examples:

- `microservices.md`: `Create a feature module with nest-module. It registers the module on app.module.ts when that file exists.` Then list every generator command with `--service=<service> --no-interactive`.
- `domain.md`: `Create entities, value objects, repository contracts and module errors with nest-entity, nest-value-object, nest-repository and nest-errors.`
- `application.md`: `Create commands and queries with nest-command and nest-query.`
- `http.md`: `Create controllers and DTOs with nest-controller. nest-errors writes map<Module>Failure.`
- `persistence.md`: `Create ORM entities, mappers and MikroORM repositories with nest-orm-entity, nest-mapper and nest-mikro-orm-repository.`
- `module.md`: `<module>.module.ts` is created by `nest-module` and updated when a command, query, controller, ORM entity or MikroORM repository is generated.
- `events.md`: `Create payloads, publishers and consumers with nest-event, nest-event-publisher and nest-event-consumer. Broker setup stays on this card.`

- [ ] **Step 3: Update schema, changelog and workspace note**

Set `openspec/schemas/nx-clean-architecture/schema.yaml` to `version: 26`.

After the Angular apply sentence, add:

```md
    If Nest feature artifacts are required, consult `backend-engineer` and run the matching `@nx-clean-architecture/plugin` generator.
```

In `bootstrap.md`, after the NestJS service paragraph, add: `After the Nest project exists, backend-engineer runs the matching @nx-clean-architecture/plugin feature generators.`

In `feature.md`, after the NestJS sentence, add: `Create Nest feature artifacts with the matching @nx-clean-architecture/plugin generators.`

In `README.md` troubleshooting, add:

```md
| Nest feature scaffolding copies skill cards by hand | Run `@nx-clean-architecture/plugin:nest-<artifact>`. Consult `backend-engineer` |
```

In `CHANGELOG.md`, set the tree revision to `26` and add:

```md
- Align `nx-clean-architecture` with schema revision `26`. The local Nx plugin generates Nest feature artifacts for `backend-engineer`. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
```

In `skills/workspace-engineer/references/monorepo.md`, add:

```md
Feature artifacts inside a Nest service belong to `backend-engineer`.
```

- [ ] **Step 4: Run guidance tests and validate the schema**

Run:

```sh
node --test tests/guidance.test.mjs
openspec schema validate nx-clean-architecture
```

Expected: PASS. Schema is valid.

---

### Task 10: Smoke the backend catalog

**Files:**

- Modify: `tests/generators.smoke.test.ts`

**Interfaces:**

- Consumes: install.sh, `nest-service`, Result stub, backend generators
- Produces: smoke coverage for module registration, command `exec`, controller `@ApiTags`, MikroORM repository and event payload

- [ ] **Step 1: Extend the smoke test**

After the frontend catalog commands and before the current assertions, add:

```ts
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
```

Add assertions. Detect the real `app.module.ts` path Nx 24 wrote; if it is nested under `src/app/`, assert that file instead of `src/app.module.ts`.

```ts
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
```

If `addToArray` fails to update a real Nx `app.module.ts`, fix `registerNestModule` to the file Nx actually writes and keep the smoke assertion on `CustomersModule`.

- [ ] **Step 2: Run the smoke test**

Run:

```sh
node --import tsx --test tests/generators.smoke.test.ts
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
| Same plugin and invoke names | 3-8 |
| Fourteen nest generators | 3-8 |
| Existing artifact fails | 3-8 |
| Composition updates only when files exist | 3, 5, 6, 7 |
| Result gates | 2, 4, 5, 7 |
| HTTP failure mapper from nest-errors | 4, 6 |
| Event generators skip Redis | 8 |
| TDD: no generated specs | 3-8 write no `.spec.ts` |
| Skill and schema routing | 1, 9 |
| Schema revision 26 | 1, 9 |
| Unit, guidance and smoke tests | 1, 2, 9, 10 |
| No docs, Redis, migrations or repair generators | no task writes them |
