# Plugin generator templates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move every workspace string the Nx plugin writes or inserts out of TypeScript template literals and into EJS template files, without changing generated output.

**Architecture:** Keep this repository a schema source, not an Nx workspace. Add `renderTemplate`, `generatorTemplate` and `libTemplate` under `plugins/nx-clean-architecture/src/lib/`. Each generator or helper still validates, computes paths and decides wiring. File bodies, config files and code-shaped snippets come from `files/` or `src/lib/templates/`. Existing generator tests remain the contract for emitted shape.

**Tech Stack:** Nx 24.1.1 generators, `@nx/devkit`, EJS 5.0.1, TypeScript, Node.js `node --test`, `tsx`.

## Global Constraints

- Success criterion: every string the plugin writes or inserts into the workspace comes from a template file. Existing generator tests still pass without rewriting business assertions.
- Approach: one EJS helper, `renderTemplate`. Templates keep their real extension (`.ts`, `.html`, `.mjs`, `.json`, …).
- Scope: new artifact files, workspace project files, JSON/config written by the plugin, and wiring or patch snippets inserted into existing files.
- Identical output: same destination paths and same emitted text as revision 26, after the current `formatFiles` call.
- Layout: single-generator artifacts live in `src/generators/<name>/files/`. Shared wiring and project repairs live in `src/lib/templates/`.
- Destination paths: TypeScript still computes workspace paths. Templates describe content only.
- One-line snippets: imports, exports and provider literals are templates too.
- Orchestration stays in TS: preconditions, `project.json` target updates, `updateJson` on `package.json`, Storybook stub deletion, and “does this import already exist?” checks.
- Bare identifiers inserted into an existing array (`CustomersFacade`, `CreateCustomerController`) stay computed in TypeScript. Import lines, export lines, provider object literals, route objects and file bodies are templates.
- `ejs`: declare `ejs` on the plugin and on this repository so tests and consumer installs can import it.
- Install: `install.sh` already copies the plugin with `cp -R`. Templates travel with that copy.
- Schema revision stays `26`. Skills and generator commands stay unchanged.
- Plugin package name is `@nx-clean-architecture/plugin`. Source lives in `plugins/nx-clean-architecture/`. Consumer path is `tools/nx-clean-architecture/`.
- `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs` or `bin/archive-change.mjs`.
- Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-plugin-templates-design.md`.

## File map

Create:

- `plugins/nx-clean-architecture/src/lib/render-template.ts`
- `plugins/nx-clean-architecture/src/lib/templates/frontend/**`
- `plugins/nx-clean-architecture/src/lib/templates/backend/**`
- `plugins/nx-clean-architecture/src/lib/templates/angular-application/**`
- `plugins/nx-clean-architecture/src/lib/templates/nest-service/**`
- `plugins/nx-clean-architecture/src/lib/templates/api-client/**`
- `plugins/nx-clean-architecture/src/lib/templates/docs/**`
- `plugins/nx-clean-architecture/src/generators/*/files/**` for generators that own artifact templates
- `tests/plugin-templates.test.ts`

Modify:

- every plugin generator and lib helper that currently writes inline workspace text
- `plugins/nx-clean-architecture/package.json`
- `package.json` and `pnpm-lock.yaml`
- `tests/install.test.mjs`
- `CHANGELOG.md`

Keep `ui-library` repairs in TypeScript. That generator writes no source files.

---

### Task 1: EJS helper and dependency

**Files:**
- Create: `plugins/nx-clean-architecture/src/lib/render-template.ts`
- Create: `tests/plugin-templates.test.ts`
- Modify: `package.json`
- Modify: `plugins/nx-clean-architecture/package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: nothing from later tasks
- Produces:
  - `renderTemplate(absolutePath: string, data?: Record<string, unknown>): string`
  - `generatorTemplate(moduleUrl: string, fileName: string): string`
  - `libTemplate(relativePath: string): string`

- [ ] **Step 1: Write the failing helper tests**

Create `tests/plugin-templates.test.ts`:

```ts
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  generatorTemplate,
  libTemplate,
  renderTemplate,
} from '../plugins/nx-clean-architecture/src/lib/render-template.ts';

test('renderTemplate interpolates values', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'hello.ts');
  writeFileSync(path, 'export class <%= className %> {}\n');
  assert.equal(renderTemplate(path, { className: 'Customer' }), 'export class Customer {}\n');
});

test('renderTemplate supports a conditional', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'page.ts');
  writeFileSync(path, '<% if (moduleName) { %>inject<% } else { %>plain<% } %>\n');
  assert.equal(renderTemplate(path, { moduleName: 'customers' }), 'inject\n');
  assert.equal(renderTemplate(path, { moduleName: '' }), 'plain\n');
});

test('renderTemplate supports a loop', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'facade.ts');
  writeFileSync(path, '<% for (const name of names) { %><%= name %>\n<% } %>');
  assert.equal(renderTemplate(path, { names: ['a', 'b'] }), 'a\nb\n');
});

test('renderTemplate throws when the template is missing', () => {
  assert.throws(() => renderTemplate('/tmp/does-not-exist-plugin-template.ts', {}), /missing|ENOENT|Template/);
});

test('generatorTemplate resolves files next to the generator module', () => {
  const url = new URL('../plugins/nx-clean-architecture/src/generators/nest-entity/generator.ts', import.meta.url).href;
  assert.match(generatorTemplate(url, 'entity.ts'), /generators\/nest-entity\/files\/entity\.ts$/);
});

test('libTemplate resolves src/lib/templates', () => {
  assert.match(libTemplate('frontend/facade.ts'), /src\/lib\/templates\/frontend\/facade\.ts$/);
});
```

- [ ] **Step 2: Run helper tests to verify they fail**

Run:

```sh
node --import tsx --test tests/plugin-templates.test.ts
```

Expected: FAIL with `Cannot find module` for `render-template.ts`.

- [ ] **Step 3: Add ejs and the helper**

Add `ejs@5.0.1` and `@types/ejs` to the root package, and `ejs@5.0.1` to the plugin:

```sh
pnpm add -D ejs@5.0.1 @types/ejs
```

Set `plugins/nx-clean-architecture/package.json` to:

```json
{
  "name": "@nx-clean-architecture/plugin",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "generators": "./generators.json",
  "dependencies": {
    "ejs": "5.0.1"
  }
}
```

Keep the root `package.json` test script unchanged in this task. Create `plugins/nx-clean-architecture/src/lib/render-template.ts`:

```ts
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';

export function renderTemplate(absolutePath: string, data: Record<string, unknown> = {}): string {
  let source: string;
  try {
    source = readFileSync(absolutePath, 'utf8');
  } catch {
    throw new Error(`Template ${absolutePath} is missing`);
  }
  return ejs.render(source, data, { filename: absolutePath });
}

export function generatorTemplate(moduleUrl: string, fileName: string): string {
  return join(dirname(fileURLToPath(moduleUrl)), 'files', fileName);
}

export function libTemplate(relativePath: string): string {
  return join(dirname(fileURLToPath(import.meta.url)), 'templates', relativePath);
}
```

If `ejs` has no default export under tsx, import with `import ejs from 'ejs'` still and keep the same call. Do not switch to `generateFiles`.

- [ ] **Step 4: Run helper tests to verify they pass**

Run:

```sh
node --import tsx --test tests/plugin-templates.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

### Task 2: Frontend wiring templates

**Files:**
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/provide-module.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/index.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/index-export-type.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/index-export-facade.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/named-import.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/use-case.provider.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/http-repository.provider.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/facade.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/route.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/frontend/route-provide-import.ts`
- Modify: `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-module/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-errors/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-model/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-facade/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-command/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-query/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/angular-http-repository/generator.ts`
- Test: `tests/frontend-generators.test.ts`

**Interfaces:**
- Consumes: `renderTemplate`, `libTemplate` from Task 1
- Produces: `writeModuleShell`, `renderFacade`, `wireUseCase`, `addAppRoute` and the other frontend wiring helpers keep the same signatures and now render snippets from `src/lib/templates/frontend/`

- [ ] **Step 1: Run the existing frontend generator tests**

Run:

```sh
node --import tsx --test tests/frontend-generators.test.ts
```

Expected: PASS. These tests stay the contract.

- [ ] **Step 2: Write the frontend wiring templates**

`provide-module.ts`:

```ts
import { makeEnvironmentProviders } from '@angular/core';

export function provide<%= symbol %>() {
  return makeEnvironmentProviders([]);
}
```

`index.ts`:

```ts
export { provide<%= symbol %> } from './provide-<%= moduleName %>';
```

`index-export-type.ts`:

```ts
export type { <%= typeName %> } from './<%= from %>';
```

`index-export-facade.ts`:

```ts
export { <%= facade %> } from './infrastructure/state/<%= moduleName %>.facade';
```

`named-import.ts`:

```ts
import { <%= symbol %> } from '<%= from %>';
```

`use-case.provider.ts`:

```ts
{ provide: <%= className %>, useFactory: (<%= repositoryCamel %>s: <%= repositoryClass %>) => new <%= className %>(<%= repositoryCamel %>s), deps: [<%= repositoryClass %>] }
```

`http-repository.provider.ts`:

```ts
{ provide: <%= repositoryClass %>, useClass: <%= httpRepositoryClass %> }
```

`facade.ts`:

```ts
import { inject, Injectable, signal } from '@angular/core';
<% for (const useCase of useCases) { -%>
import { <%= useCase.className %> } from '../../application/<%= useCase.name %>/<%= useCase.name %>.<%= useCase.kind %>';
<% } -%>

@Injectable()
export class <%= facade %> {
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');
  readonly status = this.statusState.asReadonly();
<% for (const useCase of useCases) { -%>
  private readonly <%= useCase.property %> = inject(<%= useCase.className %>);
<% } -%>

<% for (const useCase of useCases) { -%>
  async <%= useCase.property %>(): Promise<void> {
    throw new Error('<%= facade %>.<%= useCase.property %> is not implemented');
  }

<% } -%>
}
```

If the loop output adds or drops a trailing blank line versus the current `renderFacade`, adjust only EJS whitespace tags (`-%>`) until `tests/frontend-generators.test.ts` still matches. Do not change facade behavior.

`route.ts`:

```ts
{ path: '<%= page %>', loadComponent: () => import('./pages/<%= page %>/<%= page %>.page').then(m => m.<%= pageClass %>)<% if (moduleName) { %>, providers: [provide<%= moduleSymbol %>()]<% } %> }
```

`route-provide-import.ts`:

```ts
import { provide<%= moduleSymbol %> } from './modules/<%= moduleName %>';
```

End each template with a single trailing newline, matching the current strings.

- [ ] **Step 3: Point frontend-wiring at the templates**

Rewrite `plugins/nx-clean-architecture/src/lib/frontend-wiring.ts` so every file body and snippet uses `renderTemplate(libTemplate(...), data)`. Keep `addProvider`, `ensureProvideImport`, `listUseCases`, `exportFromIndex` and route insertion logic. `renderFacade` becomes:

```ts
export function renderFacade(moduleName: string, useCases: Array<{ name: string; kind: 'cmd' | 'qry' }>): string {
  return renderTemplate(libTemplate('frontend/facade.ts'), {
    facade: `${classify(moduleName)}Facade`,
    useCases: useCases.map(useCase => ({
      name: useCase.name,
      kind: useCase.kind,
      className: `${classify(useCase.name)}${useCase.kind === 'cmd' ? 'Command' : 'Query'}`,
      property: camel(useCase.name),
    })),
  });
}
```

`writeModuleShell` writes `provide-module.ts` and `index.ts` templates. `wireUseCase` renders `named-import.ts` twice and `use-case.provider.ts`. `addAppRoute` renders `route.ts` and, when `moduleName` is set, `route-provide-import.ts`.

Update callers that currently pass inline import or export strings:

- `angular-errors` and `angular-model` render `index-export-type.ts`
- `angular-facade` renders `named-import.ts` and `index-export-facade.ts`
- `angular-command` and `angular-query` keep calling `wireUseCase`
- `angular-http-repository` renders `named-import.ts` twice and `http-repository.provider.ts`

Do not change generator validation.

- [ ] **Step 4: Re-run frontend generator tests**

Run:

```sh
node --import tsx --test tests/frontend-generators.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

### Task 3: Angular artifact templates

**Files:**
- Create: `plugins/nx-clean-architecture/src/generators/angular-errors/files/errors.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-model/files/model.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-repository/files/repository.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-command/files/command.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-query/files/query.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-mapper/files/mapper.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-http-repository/files/http-repository.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-page/files/page.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-page/files/page.html`
- Create: `plugins/nx-clean-architecture/src/generators/angular-page/files/page.scss`
- Create: `plugins/nx-clean-architecture/src/generators/angular-ui-component/files/component.ts`
- Create: `plugins/nx-clean-architecture/src/generators/angular-ui-component/files/component.html`
- Create: `plugins/nx-clean-architecture/src/generators/angular-ui-component/files/component.scss`
- Modify: the matching `generator.ts` files
- Test: `tests/frontend-generators.test.ts`

**Interfaces:**
- Consumes: `renderTemplate`, `generatorTemplate` from Task 1; frontend wiring from Task 2
- Produces: each listed Angular generator writes its artifact by rendering `files/`

- [ ] **Step 1: Write the artifact templates with the current source text**

`angular-errors/files/errors.ts`:

```ts
export type <%= errorType %> = { readonly code: 'unexpected' };
```

`angular-model/files/model.ts`:

```ts
export interface <%= model %> {
  readonly id: string;
}
```

`angular-repository/files/repository.ts`:

```ts
import type { Result } from '<%= resultImport %>';
import type { <%= model %> } from './<%= name %>.model';
import type { <%= errorType %> } from './<%= moduleName %>.errors';

export abstract class <%= model %>Repository {
  abstract findById(id: string): Promise<Result<<%= model %>, <%= errorType %>>>;
}
```

`angular-command/files/command.ts`:

```ts
import type { Result } from '<%= resultImport %>';
import { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export interface <%= useCase %>Input {}

export interface <%= useCase %>Output {}

export class <%= useCase %>Command {
  constructor(private readonly <%= repository %>s: <%= repositoryClass %>) {}

  async exec(_input: <%= useCase %>Input): Promise<Result<<%= useCase %>Output, <%= errorType %>>> {
    throw new Error('<%= useCase %>Command.exec is not implemented');
  }
}
```

`angular-query/files/query.ts` is the same file with `Query` instead of `Command`.

`angular-mapper/files/mapper.ts`:

```ts
import type { <%= model %> } from '../../domain/<%= name %>.model';

export function toDomain(_dto: { id: string }): <%= model %> {
  throw new Error('toDomain is not implemented');
}

export function toDto(_model: <%= model %>): { id: string } {
  throw new Error('toDto is not implemented');
}
```

`angular-http-repository/files/http-repository.ts`:

```ts
import { inject } from '@angular/core';
import type { Result } from '<%= resultImport %>';
import * as generatedClient from '<%= clientImport %>';
import { <%= model %>Repository } from '../../domain/<%= name %>.repository';
import type { <%= model %> } from '../../domain/<%= name %>.model';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { toDomain, toDto } from './<%= name %>.mapper';

void generatedClient;
void toDomain;
void toDto;

export class <%= model %>HttpRepository extends <%= model %>Repository {
  private readonly api = inject(Object);

  async findById(_id: string): Promise<Result<<%= model %>, <%= errorType %>>> {
    throw new Error('<%= model %>HttpRepository.findById is not implemented');
  }
}
```

`angular-page/files/page.ts`:

```ts
<% if (moduleName) { -%>
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { <%= facadeClass %> } from '../../modules/<%= moduleName %>';
<% } else { -%>
import { ChangeDetectionStrategy, Component } from '@angular/core';
<% } -%>

@Component({
  selector: 'app-<%= name %>-page',
  templateUrl: './<%= name %>.page.html',
  styleUrl: './<%= name %>.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <%= pageClass %> {
<% if (moduleName) { -%>
  private readonly <%= moduleName %> = inject(<%= facadeClass %>);
<% } -%>
}
```

`angular-page/files/page.html`:

```html
<h1 i18n><%= pageTitle %></h1>
```

`angular-page/files/page.scss`: empty file.

`angular-ui-component/files/component.ts`:

```ts
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-<%= name %>',
  templateUrl: './<%= name %>.component.html',
  styleUrl: './<%= name %>.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <%= componentClass %> {
  readonly value = input('');
  readonly changed = output<string>();
}
```

`angular-ui-component/files/component.html`:

```html
<p i18n>{{ value() }}</p>
```

`angular-ui-component/files/component.scss`: empty file.

- [ ] **Step 2: Switch each Angular generator to render its files**

Each generator keeps its current asserts and destination path. Replace the `tree.write(..., \`...\`)` body with:

```ts
tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'model.ts'), { model: classify(schema.name) }));
```

Use the matching template file name and data keys from Step 1. Page writes `.ts`, `.html` and `.scss`. UI component writes `.ts`, `.html` and `.scss`. Empty scss still writes `''` by rendering the empty template.

- [ ] **Step 3: Re-run frontend generator tests**

Run:

```sh
node --import tsx --test tests/frontend-generators.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit**

Skip unless the user asks.

---

### Task 4: Backend wiring templates

**Files:**
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/module.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/index.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/index-export-class.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/index-export-type.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/named-import.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/use-case.provider.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/mikro-orm.provider.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/for-feature.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/backend/app-module-import.ts`
- Modify: `plugins/nx-clean-architecture/src/lib/backend-wiring.ts`
- Modify: Nest generators that currently pass inline import or export strings
- Test: `tests/backend-generators.test.ts`

**Interfaces:**
- Consumes: `renderTemplate`, `libTemplate` from Task 1
- Produces: Nest wiring helpers keep the same signatures and render `src/lib/templates/backend/`

- [ ] **Step 1: Run the existing backend generator tests**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

- [ ] **Step 2: Write the backend wiring templates**

`module.ts`:

```ts
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class <%= symbol %> {}
```

`index.ts`:

```ts
export { <%= symbol %> } from './<%= moduleName %>.module';
```

`index-export-class.ts`:

```ts
export { <%= className %> } from './<%= from %>';
```

`index-export-type.ts`:

```ts
export type { <%= typeName %> } from './<%= from %>';
```

`named-import.ts`:

```ts
import { <%= symbol %> } from '<%= from %>';
```

`use-case.provider.ts`:

```ts
{ provide: <%= className %>, useFactory: (<%= repositoryCamel %>s: <%= repositoryClass %>) => new <%= className %>(<%= repositoryCamel %>s), inject: [<%= repositoryClass %>] }
```

`mikro-orm.provider.ts`:

```ts
{ provide: <%= repositoryClass %>, useClass: <%= mikroOrmRepositoryClass %> }
```

`for-feature.ts`:

```ts
MikroOrmModule.forFeature([<%= entity %>OrmEntity])
```

`app-module-import.ts`:

```ts
import { <%= symbol %> } from '<%= from %>';
```

- [ ] **Step 3: Point backend-wiring and Nest callers at the templates**

`writeNestModuleShell` renders `module.ts` and `index.ts`. `registerNestModule` renders `app-module-import.ts`. `wireNestUseCase` renders `named-import.ts` and `use-case.provider.ts`.

Update:

- `nest-entity` / `nest-value-object` export with `index-export-class.ts`
- `nest-errors` export with `index-export-type.ts`
- `nest-controller` import with `named-import.ts`
- `nest-orm-entity` and `nest-mikro-orm-repository` imports with `named-import.ts`, provider with `mikro-orm.provider.ts`, feature item with `for-feature.ts`

Keep array insertion and existence checks in TypeScript.

- [ ] **Step 4: Re-run backend generator tests**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

### Task 5: Nest artifact templates

**Files:**
- Create: `plugins/nx-clean-architecture/src/generators/nest-entity/files/entity.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-value-object/files/value-object.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-errors/files/errors.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-errors/files/failure.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-repository/files/repository.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-command/files/command.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-query/files/query.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-controller/files/controller.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-controller/files/dto.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-orm-entity/files/orm-entity.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-mapper/files/mapper.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/files/mikro-orm-repository.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-event/files/event.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-event-publisher/files/publisher.ts`
- Create: `plugins/nx-clean-architecture/src/generators/nest-event-consumer/files/consumer.ts`
- Modify: the matching `generator.ts` files
- Test: `tests/backend-generators.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers and Task 4 wiring
- Produces: each listed Nest generator writes its artifact by rendering `files/`

- [ ] **Step 1: Write the Nest artifact templates with the current source text**

`entity.ts`:

```ts
export class <%= className %> {
  private constructor(readonly id: string) {}

  static create(_id: string): <%= className %> {
    throw new Error('<%= className %>.create is not implemented');
  }
}
```

`value-object.ts`:

```ts
export class <%= className %> {
  private constructor(readonly value: string) {}

  static create(_value: string): <%= className %> {
    throw new Error('<%= className %>.create is not implemented');
  }
}
```

`errors.ts`:

```ts
export type <%= errorType %> = { readonly code: 'unexpected' };
```

`failure.ts`:

```ts
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export function <%= mapper %>(_error: <%= errorType %>): never {
  throw new Error('<%= mapper %> is not implemented');
}
```

`repository.ts`:

```ts
import type { Result } from '<%= resultImport %>';
import type { <%= entity %> } from './<%= name %>';
import type { <%= errorType %> } from './<%= moduleName %>.errors';

export abstract class <%= entity %>Repository {
  abstract findById(id: string): Promise<Result<<%= entity %>, <%= errorType %>>>;
  abstract save(entity: <%= entity %>): Promise<Result<<%= entity %>, <%= errorType %>>>;
}
```

`command.ts`:

```ts
import type { Result } from '<%= resultImport %>';
import { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export interface <%= useCase %>Input {}

export interface <%= useCase %>Output {}

export class <%= useCase %>Command {
  constructor(private readonly <%= repository %>s: <%= repositoryClass %>) {}

  async exec(_input: <%= useCase %>Input): Promise<Result<<%= useCase %>Output, <%= errorType %>>> {
    throw new Error('<%= useCase %>Command.exec is not implemented');
  }
}
```

`query.ts` is the same file with `Query` instead of `Command`.

`dto.ts`:

```ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class <%= request %> {
  @ApiProperty()
  @IsString()
  name!: string;
}

export class <%= response %> {
  @ApiProperty()
  id!: string;
}
```

`controller.ts`:

```ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { <%= useCaseClass %> } from '<%= useCaseImport %>';
import { <%= mapper %> } from '../<%= moduleName %>.failure';
import { <%= request %>, <%= response %> } from './<%= name %>.dto';

@ApiTags('<%= moduleName %>')
@Controller('<%= moduleName %>')
export class <%= controller %> {
  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}

  @Post()
  async handle(@Body() body: <%= request %>): Promise<<%= response %>> {
    const result = await this.<%= useCaseCamel %>.exec({ name: body.name });
    if (!result.ok) {
      throw <%= mapper %>(result.error);
    }
    return { id: result.value.id };
  }
}
```

`orm-entity.ts`:

```ts
import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class <%= entity %>OrmEntity {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
```

`mapper.ts`:

```ts
import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';

export function toDomain(_entity: <%= entity %>OrmEntity): <%= entity %> {
  throw new Error('toDomain is not implemented');
}

export function toPersistence(_entity: <%= entity %>): <%= entity %>OrmEntity {
  throw new Error('toPersistence is not implemented');
}
```

`mikro-orm-repository.ts`:

```ts
import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '<%= resultImport %>';
import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>Repository } from '../../domain/<%= name %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';
import { toDomain, toPersistence } from './<%= name %>.mapper';

void <%= entity %>OrmEntity;
void toDomain;
void toPersistence;

export class <%= entity %>MikroOrmRepository extends <%= entity %>Repository {
  constructor(private readonly em: EntityManager) {}

  async findById(_id: string): Promise<Result<<%= entity %>, <%= errorType %>>> {
    throw new Error('<%= entity %>MikroOrmRepository.findById is not implemented');
  }

  async save(_entity: <%= entity %>): Promise<Result<<%= entity %>, <%= errorType %>>> {
    throw new Error('<%= entity %>MikroOrmRepository.save is not implemented');
  }
}
```

`event.ts`:

```ts
export interface <%= eventClass %> {
  readonly name: '<%= name %>';
  readonly version: 1;
  readonly id: string;
}
```

`publisher.ts`:

```ts
export class <%= publisher %> {
  async publish(_payload: { id: string }): Promise<void> {
    throw new Error('<%= publisher %>.publish is not implemented');
  }
}
```

`consumer.ts`:

```ts
import { <%= useCaseClass %> } from '<%= useCaseImport %>';

export class <%= consumer %> {
  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}

  async handle(event: { version: number; id: string }): Promise<void> {
    if (event.version !== 1) {
      throw new Error('Unsupported <%= name %> version');
    }
    await this.<%= useCaseCamel %>.exec({ id: event.id });
  }
}
```

- [ ] **Step 2: Switch each Nest generator to render its files**

Keep current validation and paths. Replace inline `tree.write` bodies with `renderTemplate(generatorTemplate(import.meta.url, '<file>'), data)`. `nest-errors` writes `errors.ts` and `failure.ts`. `nest-controller` writes `controller.ts` and `dto.ts`.

- [ ] **Step 3: Re-run backend generator tests**

Run:

```sh
node --import tsx --test tests/backend-generators.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit**

Skip unless the user asks.

---

### Task 6: Workspace project templates

**Files:**
- Create: `plugins/nx-clean-architecture/src/lib/templates/angular-application/tsconfig.typecheck.json`
- Create: `plugins/nx-clean-architecture/src/lib/templates/angular-application/proxy.conf.mjs`
- Create: `plugins/nx-clean-architecture/src/lib/templates/angular-application/playwright.config.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/angular-application/localize-setup.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/nest-service/mikro-orm.config.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/nest-service/mikro-orm.module.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/nest-service/generate-openapi.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/nest-service/swagger-main.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/nest-service/persistence-import.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/api-client/project.json`
- Create: `plugins/nx-clean-architecture/src/lib/templates/api-client/ng-openapi.mjs`
- Create: `plugins/nx-clean-architecture/src/lib/templates/api-client/index.ts`
- Create: `plugins/nx-clean-architecture/src/lib/templates/api-client/README.md`
- Create: `plugins/nx-clean-architecture/src/lib/templates/api-client/eslint.generated.mjs`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/project.json`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/package.json`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/pyproject.toml`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/zensical.toml`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/index.md`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/workspace-index.md`
- Create: `plugins/nx-clean-architecture/src/lib/templates/docs/gitignore`
- Create: `plugins/nx-clean-architecture/src/generators/design-system/files/README.md`
- Create: `plugins/nx-clean-architecture/src/generators/shared-library/files/README.md`
- Modify: `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- Modify: `plugins/nx-clean-architecture/src/lib/nest-service.ts`
- Modify: `plugins/nx-clean-architecture/src/lib/api-client.ts`
- Modify: `plugins/nx-clean-architecture/src/lib/docs.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/design-system/generator.ts`
- Modify: `plugins/nx-clean-architecture/src/generators/shared-library/generator.ts`
- Test: `tests/generators.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers
- Produces: workspace helpers write project files and patches from templates

- [ ] **Step 1: Run the existing workspace generator tests**

Run:

```sh
node --import tsx --test tests/generators.test.ts
```

Expected: PASS.

- [ ] **Step 2: Write workspace templates with the current file text**

`tsconfig.typecheck.json`:

```json
{
  "extends": "./tsconfig.app.json",
  "compilerOptions": {
    "rootDir": "../..",
    "declarationMap": false
  },
  "include": ["src/**/*.ts"]
}
```

Keep a trailing newline after the JSON object, matching `JSON.stringify(..., null, 2) + '\n'`.

`proxy.conf.mjs`:

```js
export default {
  '/api': {
    target: '<%= apiOrigin %>',
    secure: false,
    changeOrigin: true,
    bypass(req) {
      if (req.headers.accept?.includes('text/html')) {
        return '/index.html';
      }
    },
  },
};
```

`playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 1,
  use: { baseURL: 'http://localhost:<%= port %>' },
  webServer: [
    {
      command: 'pnpm nx serve-e2e <%= name %>',
      url: 'http://localhost:<%= port %>',
      reuseExistingServer: false,
    },
  ],
});
```

`localize-setup.ts`:

```ts
import '@angular/localize/init';
```

`mikro-orm.config.ts`:

```ts
import { defineConfig } from '@mikro-orm/postgresql';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';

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
```

`mikro-orm.module.ts`:

```ts
import { Module } from '@nestjs/common';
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
```

`generate-openapi.ts`:

```ts
import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '<%= appModuleImport %>';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('<%= name %>').setVersion('1').build());
  writeFileSync('microservices/<%= name %>/openapi.json', JSON.stringify(document, null, 2));
  await app.close();
}

void generate();
```

`swagger-main.ts` is the current snippet inserted before `await app.listen`, including the `${name}` title:

```ts
if (process.env.NODE_ENV !== 'production') {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('<%= name %>').setVersion('1').build());
    SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs-json' });
  }
  await app.listen
```

`persistence-import.ts`:

```ts
import { PersistenceModule } from '<%= persistenceImport %>';
```

`api-client/project.json`:

```json
{
  "name": "<%= service %>-api-client",
  "root": "<%= root %>",
  "tags": ["platform:frontend", "type:library", "scope:shared"],
  "targets": {
    "generate": {
      "executor": "nx:run-commands",
      "dependsOn": ["<%= service %>:openapi"],
      "options": { "command": "pnpm exec ng-openapi -c <%= root %>/ng-openapi.mjs" }
    }
  }
}
```

If this rendered JSON differs from the current `JSON.stringify(..., null, 2)` output only by key order or spacing, keep the current stringify shape. Tests parse or match `clientName`; smoke still generates the client project.

`api-client/ng-openapi.mjs`:

```js
export default {
  clientName: '<%= service %>',
  input: 'microservices/<%= service %>/openapi.json',
  output: '<%= root %>/src/generated',
};
```

`api-client/index.ts`:

```ts
export {};
```

`api-client/README.md`:

```md
# <%= service %> API client

Generated sources live in `src/generated` and must not be edited.
```

`api-client/eslint.generated.mjs`:

```js
export default [{ ignores: ['src/generated/**'] }];
```

`docs/project.json`:

```json
{
  "name": "docs",
  "root": "docs",
  "tags": ["platform:docs", "type:docs", "scope:shared"],
  "targets": {
    "serve": { "executor": "nx:run-commands", "options": { "command": "uv run zensical serve", "cwd": "docs" } },
    "build": { "executor": "nx:run-commands", "options": { "command": "uv run zensical build", "cwd": "docs" } }
  }
}
```

Match the current `JSON.stringify` pretty-print if tests or smoke depend on exact bytes.

`docs/package.json`:

```json
{ "name": "docs", "private": true }
```

`docs/pyproject.toml`:

```toml
[project]
name = "docs"
version = "0.0.0"
dependencies = ["zensical"]
```

`docs/zensical.toml`:

```toml
[project]
docs_dir = "content"
site_dir = "site"
nav = [
  { "Home" = "index.md" },
  { "Workspace" = "workspace/index.md" },
]
```

`docs/index.md`:

```md
# Workspace

## Documentation

Replace this stub with workspace facts after generation.
```

`docs/workspace-index.md`:

```md
# Workspace

## Shared libraries

Replace this stub with workspace facts after generation.
```

`docs/gitignore` (written to `docs/.gitignore`):

```
site/
.venv/
```

`design-system/files/README.md`:

```md
# design-system

Tokens live here. Do not invent values in this generator.
```

`shared-library/files/README.md`:

```md
# <%= name %>
```

- [ ] **Step 3: Switch workspace helpers and README writers to templates**

`applyAngularApplicationRepairs` renders typecheck JSON, the shared proxy template twice, and Playwright config. Target updates stay in TypeScript.

`applyAngularLocalize` appends the rendered localize import. `package.json` and project target updates stay in TypeScript.

`applyNestServiceRepairs` renders MikroORM files, PersistenceModule import, Swagger snippet and `generate-openapi.ts`. Dependency and `project.json` target updates stay in TypeScript.

`writeApiClientProject` and `writeDocsProject` render every file they write today.

`design-system` and `shared-library` render README templates when the README is missing.

- [ ] **Step 4: Re-run workspace generator tests**

Run:

```sh
node --import tsx --test tests/generators.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

### Task 7: Install copy, leftover scan, changelog and full suite

**Files:**
- Modify: `tests/install.test.mjs`
- Modify: `tests/plugin-templates.test.ts`
- Modify: `package.json`
- Modify: `CHANGELOG.md`

**Interfaces:**
- Consumes: templates from Tasks 2–6
- Produces: install and leftover-scan coverage; changelog note; green full suite

- [ ] **Step 1: Write the failing install and leftover-scan tests**

In both install assertions that already check `tools/nx-clean-architecture/package.json`, also assert:

```js
assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/src/generators/nest-entity/files/entity.ts')), true);
assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/src/lib/templates/frontend/facade.ts')), true);
```

Use `created` instead of `root` in the create-workspace install test.

Add to `tests/plugin-templates.test.ts`:

```ts
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

test('plugin TypeScript no longer embeds generated workspace source', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../plugins/nx-clean-architecture/src');
  const leftovers = walk(root)
    .filter(path => path.endsWith('.ts'))
    .flatMap(path => {
      const source = readFileSync(path, 'utf8');
      return /tree\.write\([^)]*`/.test(source) || /return `import \{/.test(source) || /return `export /.test(source)
        ? [path]
        : [];
    });
  assert.deepEqual(leftovers, []);
});
```

If a remaining `tree.write` uses a template literal only to append already-rendered text, such as `` `${current}${statement}\n` ``, that is composition, not generated source. Narrow the assertion so those appends stay allowed, and fail on inline artifact bodies such as `` `export class ${ `` or `` `import { Module } from '@nestjs/common'``.

- [ ] **Step 2: Run the new tests**

Run:

```sh
node --test tests/install.test.mjs
node --import tsx --test tests/plugin-templates.test.ts
```

Expected: install tests FAIL until the assertions are added and templates exist. After Tasks 2–6, leftover scan should PASS. If leftover scan fails, move the remaining inline source into a template before continuing.

- [ ] **Step 3: Register the helper tests and update the changelog**

Set the root test script to:

```json
"test": "node --test && node --import tsx --test tests/generators.test.ts tests/frontend-generators.test.ts tests/backend-generators.test.ts tests/plugin-templates.test.ts tests/generators.smoke.test.ts"
```

Add under `CHANGELOG.md` `## Unreleased`:

```md
- Keep `nx-clean-architecture` on schema revision `26`. The local Nx plugin reads generator templates from disk instead of inline TypeScript strings. Generated workspace output is unchanged. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
```

- [ ] **Step 4: Run the full suite**

Run:

```sh
pnpm test
openspec schema validate nx-clean-architecture
```

Expected: PASS. Schema stays valid at revision `26`.

Do not run AC-001 through AC-010.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

## Spec coverage

| Spec requirement | Task |
| --- | --- |
| `renderTemplate` / EJS / path helpers | 1 |
| `ejs` declared on plugin and repo | 1 |
| Frontend wiring and artifact templates | 2, 3 |
| Backend wiring and artifact templates | 4, 5 |
| Workspace project templates | 6 |
| Identical generated output | 2–6 existing generator tests |
| Install copies templates | 7 |
| Helper tests | 1, 7 |
| Schema stays `26` | 7 |
| Skills and commands unchanged | no task edits them |
| `ui-library` stays TypeScript repairs | no template task for it |
