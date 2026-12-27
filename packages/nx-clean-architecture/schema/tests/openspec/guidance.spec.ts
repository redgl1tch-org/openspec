import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'vitest';
import { fileURLToPath } from 'node:url';
import { consumer, schema } from './consumer';

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../../../../');
const skills = ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director'];

const schemaRoutes = {
  proposal: [],
  impact: ['conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
  'scope-approval': [],
  specs: [],
  design: ['conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
  verification: ['testing/tdd', 'testing/quality-gates'],
  tasks: ['testing/tdd', 'parallelization', 'conventions/git'],
  'implementation-approval': [],
};

const skillRoutes = {
  proposal: ['art-director', 'workspace-engineer'],
  impact: ['workspace-engineer', 'art-director', 'backend-engineer'],
  design: ['frontend-engineer', 'art-director', 'backend-engineer', 'workspace-engineer'],
  verification: ['frontend-engineer', 'backend-engineer', 'art-director', 'workspace-engineer'],
  tasks: skills,
};

const movedSchemaPaths = [
  'references/architecture/monorepo.md',
  'references/architecture/packages.md',
  'references/architecture/design-system.md',
  'references/architecture/frontend.md',
  'references/architecture/microservices.md',
  'references/architecture/events.md',
  'references/conventions/dependencies.md',
  'references/testing/frontend.md',
  'references/testing/backend.md',
  'references/documentation/docs.md',
];

const changeTypeGuides = ['change-types/bootstrap', 'change-types/feature', 'change-types/bugfix', 'change-types/refactor'];

function skillFile(name, relative = 'SKILL.md') {
  return join(repo, 'packages/nx-clean-architecture/skills', name, relative);
}

test('rendered prompts route to skills and shared schema guidance', t => {
  const { root, json, put } = consumer(t, 'routing');
  const prompts = {};
  const contexts = {};
  for (const [id, keys] of Object.entries(schemaRoutes)) {
    const rendered = json('instructions', id, '--change', 'routing');
    prompts[id] = rendered.instruction;
    contexts[id] = rendered.context;
    assert.equal(rendered.template.match(/^# /gm)?.length, 1, `${id} has one document title`);
    if (id === 'proposal') {
      assert.match(rendered.instruction, /openspec schema which nx-clean-architecture --json/);
      assert.match(rendered.instruction, /references\/change-types\//);
    } else if (keys.length > 0 || (skillRoutes[id] ?? []).length > 0) {
      assert.match(rendered.instruction, /openspec schema which nx-clean-architecture --json/);
    }
    for (const key of keys) {
      const path = `references/${key}.md`;
      assert.ok(rendered.instruction.includes(path), `${id} must route to ${path}`);
      assert.match(readFileSync(join(root, schema, path), 'utf8'), /^# .+\n[\s\S]*\S/);
    }
    for (const name of skillRoutes[id] ?? []) {
      assert.ok(rendered.instruction.includes(name), `${id} must consult ${name}`);
    }
    const file = id === 'specs' ? 'specs/customers/spec.md' : `${id}.md`;
    put(file, id === 'tasks' ? '- [ ] 1.1 Check routing\n' : rendered.template);
  }
  for (const key of changeTypeGuides) {
    const path = `references/${key}.md`;
    assert.match(readFileSync(join(root, schema, path), 'utf8'), /^# .+\n[\s\S]*\S/);
  }
  for (const path of movedSchemaPaths) {
    assert.equal(existsSync(join(root, schema, path)), false, `${path} must leave the schema`);
  }
  for (const name of skills) {
    assert.match(readFileSync(skillFile(name), 'utf8'), /^---\nname: /);
    assert.equal(existsSync(join(root, '.agents/skills', name, 'SKILL.md')), true);
  }
  assert.match(readFileSync(join(root, schema, 'references/README.md'), 'utf8'), /openspec schema which nx-clean-architecture --json/);
  for (const name of skills) {
    assert.match(readFileSync(join(root, schema, 'references/README.md'), 'utf8'), new RegExp(name));
  }
  assert.match(prompts.impact, /scope approval/i);
  assert.match(prompts.impact, /Do not write `?scope-approval\.md`?/);
  assert.match(prompts['scope-approval'], /Do not self-approve/);
  assert.match(prompts['scope-approval'], /Never invent Approved by/);
  assert.match(prompts['scope-approval'], /gh api user --jq \.login/);
  assert.match(prompts['scope-approval'], /Do not ask the human for the name/);
  assert.match(prompts.specs, /scope-approval\.md/);
  assert.match(prompts.design, /scope-approval\.md/);
  assert.match(prompts.tasks, /implementation approval/i);
  assert.match(prompts.tasks, /Do not write `?implementation-approval\.md`?/);
  assert.match(prompts['implementation-approval'], /Do not self-approve/);
  assert.match(prompts['implementation-approval'], /Never invent Approved by/);
  assert.match(prompts['implementation-approval'], /gh api user --jq \.login/);
  assert.match(prompts['implementation-approval'], /Do not ask the human for the name/);
  const apply = json('instructions', 'apply', '--change', 'routing');
  assert.match(apply.instruction, /implementation-approval\.md/);
  assert.match(apply.instruction, /Do not self-approve/);
  assert.match(apply.instruction, /verification\.md/);
  assert.match(apply.instruction, /archive approval/i);
  assert.match(apply.instruction, /openspec schema which nx-clean-architecture --json/);
  assert.match(apply.instruction, /stack from project context/);
  assert.match(apply.context, /Angular 22 applications/);
  assert.match(apply.context, /NestJS 12 microservices/);
  for (const name of skills) {
    assert.match(apply.instruction, new RegExp(name));
  }
  assert.match(apply.instruction, /Skill/);

  assert.match(prompts.proposal, /stack from project context/);
  for (const id of ['proposal', 'impact', 'design']) {
    assert.match(contexts[id], /Angular 22 applications/);
    assert.match(contexts[id], /NestJS 12 microservices/);
    assert.match(contexts[id], /MikroORM/);
    assert.match(contexts[id], /PostgreSQL/);
    assert.match(contexts[id], /typed Result\s+contracts/);
    assert.match(contexts[id], /generated from OpenAPI/);
    assert.doesNotMatch(prompts[id], /Angular 22 applications, NestJS 12 microservices/);
  }
  assert.match(prompts.proposal, /openspec list --specs/);
  assert.match(prompts.proposal, /openspec show/);
  assert.match(prompts.proposal, /--no-scenarios/);
  assert.match(prompts.proposal, /durable system behavior/);
  assert.match(prompts.specs, /Purpose/);
  assert.match(prompts.specs, /50\+/);
  assert.match(prompts.specs, /500 characters/);
  assert.match(prompts.specs, /planningHome\.root/);
  assert.match(prompts.specs, /WHEN or GIVEN/);
  assert.match(prompts.tasks, /Workflow follow-up/);
  assert.match(prompts.tasks, /final wave is\s+for integration checks only/i);
  assert.match(prompts.tasks, /Depends on/);
  assert.match(prompts.tasks, /Generator/);
  assert.match(prompts.tasks, /--no-interactive/);
  assert.match(prompts.tasks, /auto-wired paths/);
  assert.match(prompts.tasks, /\bSkill\b/);
  assert.match(prompts.tasks, /one Git commit boundary/);
  assert.match(prompts.tasks, /references\/conventions\/git\.md/);
  assert.match(prompts.tasks, /Conventional Commits/);
  assert.match(prompts.tasks, /check-tasks\.mjs/);
  assert.match(prompts.impact, /Result packages/);
  assert.match(prompts.impact, /generated clients/);
  assert.match(prompts.impact, /Do not copy example project names/);
  assert.match(prompts.impact, /packages\/frontend\/design-system/);
  assert.match(prompts.impact, /packages\/frontend\/ui/);
  assert.match(prompts.impact, /docs\//);
  assert.match(prompts.impact, /Zensical/);
  assert.match(prompts.design, /Omit empty sections/);
  const tdd = readFileSync(join(root, schema, 'references/testing/tdd.md'), 'utf8');
  const backend = readFileSync(skillFile('backend-engineer', 'references/testing.md'), 'utf8');
  const frontend = readFileSync(skillFile('frontend-engineer', 'references/architecture.md'), 'utf8');
  const frontendTesting = readFileSync(skillFile('frontend-engineer', 'references/testing.md'), 'utf8');
  const events = readFileSync(skillFile('backend-engineer', 'references/events.md'), 'utf8');
  assert.doesNotMatch(tdd, /project runner|Nx `?test`? target/i);
  assert.doesNotMatch(tdd, /Use Vitest for colocated `\*\.spec\.ts` unit tests/);
  assert.match(backend, /Nx `?test`? target/);
  assert.match(backend, /Do not add a second runner/);
  assert.match(frontendTesting, /runner configured on the Angular project's Nx `test` target/);
  assert.match(backend, /decorator metadata/);
  assert.match(backend, /unplugin-swc/);
  assert.match(backend, /Testcontainers/);
  assert.match(backend, /PostgreSQL/);
  assert.match(backend, /\/docs-json/);
  assert.match(backend, /NODE_ENV=production/);
  assert.match(backend, /404/);
  assert.match(backend, /module tags/i);
  assert.match(backend, /\["auth"\]/);
  assert.match(backend, /\["organizations"\]/);
  const frontendSkill = readFileSync(skillFile('frontend-engineer'), 'utf8');
  const frontendDomain = readFileSync(skillFile('frontend-engineer', 'references/domain.md'), 'utf8');
  const frontendApplication = readFileSync(skillFile('frontend-engineer', 'references/application.md'), 'utf8');
  const frontendInfrastructure = readFileSync(skillFile('frontend-engineer', 'references/infrastructure.md'), 'utf8');
  const frontendState = readFileSync(skillFile('frontend-engineer', 'references/state.md'), 'utf8');
  const frontendUi = readFileSync(skillFile('frontend-engineer', 'references/ui.md'), 'utf8');
  assert.match(frontendTesting, /playwright\.config/);
  assert.match(frontendTesting, /PostgreSQL/);
  assert.match(frontendTesting, /DATABASE_URL/);
  const microservices = readFileSync(skillFile('backend-engineer', 'references/architecture.md'), 'utf8');
  const backendSkill = readFileSync(skillFile('backend-engineer'), 'utf8');
  const backendDomain = readFileSync(skillFile('backend-engineer', 'references/domain.md'), 'utf8');
  const backendApplication = readFileSync(skillFile('backend-engineer', 'references/application.md'), 'utf8');
  const backendHttp = readFileSync(skillFile('backend-engineer', 'references/http.md'), 'utf8');
  const backendPersistence = readFileSync(skillFile('backend-engineer', 'references/persistence.md'), 'utf8');
  const backendModule = readFileSync(skillFile('backend-engineer', 'references/module.md'), 'utf8');
  const packages = readFileSync(skillFile('workspace-engineer', 'references/packages.md'), 'utf8');
  const designSystem = readFileSync(skillFile('art-director', 'references/design-system.md'), 'utf8');
  const naming = readFileSync(join(root, schema, 'references/conventions/naming.md'), 'utf8');
  assert.match(packages, /workspace package/);
  assert.match(microservices, /modules\/<module>\//);
  assert.match(microservices, /core\/persistence\//);
  assert.match(microservices, /@nestjs\/swagger/);
  assert.match(microservices, /\/docs-json/);
  assert.match(microservices, /SwaggerModule\.setup\('docs'/);
  assert.match(microservices, /NODE_ENV/);
  assert.match(microservices, /setGlobalPrefix/);
  assert.match(microservices, /@ApiTags\('<module>'\)/);
  assert.match(microservices, /auth/);
  assert.match(microservices, /organizations/);
  for (const card of ['domain.md', 'application.md', 'http.md', 'persistence.md', 'module.md']) {
    assert.equal(existsSync(skillFile('backend-engineer', `references/${card}`)), true, `${card} must exist`);
    assert.match(backendSkill, new RegExp(card.replace('.', '\\.')));
  }
  assert.match(backendSkill, /NestJS 12/);
  assert.match(backendSkill, /MikroORM 7/);
  assert.match(backendSkill, /pause/);
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-module/);
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-controller/);
  assert.match(backendSkill, /pnpm nx g @nx-clean-architecture\/plugin:nest-command/);
  assert.match(backendSkill, /tools\/nx-clean-architecture\/package.json/);
  assert.doesNotMatch(backendSkill, /pnpm nx g @nx\/nest:resource/);
  assert.match(microservices, /NestJS 12/);
  assert.match(microservices, /MikroORM 7/);
  assert.match(backendDomain, /invariants/);
  assert.match(backendDomain, /@mikro-orm/);
  assert.match(backendApplication, /CreateCustomerCommand/);
  assert.match(backendApplication, /GetCustomerByIdQuery/);
  assert.match(backendHttp, /@ApiTags/);
  assert.match(backendHttp, /one endpoint/);
  assert.match(backendPersistence, /toDomain/);
  assert.match(backendPersistence, /toPersistence/);
  assert.match(backendModule, /useFactory/);
  assert.match(events, /version/);
  assert.match(events, /failed `Result`|failed Result/);
  const bootstrap = readFileSync(join(root, schema, 'references/change-types/bootstrap.md'), 'utf8');
  assert.match(bootstrap, /\/docs/);
  assert.match(bootstrap, /backend-engineer/);
  assert.match(bootstrap, /module tags/);
  assert.doesNotMatch(microservices, /domains\/<domain>\//);
  assert.match(packages, /packages\/shared\/arch/);
  assert.match(packages, /primitive/i);
  assert.match(packages, /Do not create `packages\/shared\/result`/);
  assert.match(packages, /ng-openapi/);
  const docs = readFileSync(skillFile('workspace-engineer', 'references/documentation/docs.md'), 'utf8');
  const home = readFileSync(skillFile('workspace-engineer', 'references/documentation/home.md'), 'utf8');
  const workspace = readFileSync(skillFile('workspace-engineer', 'references/documentation/workspace.md'), 'utf8');
  const appTechnical = readFileSync(skillFile('frontend-engineer', 'references/documentation/app-technical.md'), 'utf8');
  const appEngineering = readFileSync(skillFile('frontend-engineer', 'references/documentation/app-engineering.md'), 'utf8');
  const appProduct = readFileSync(skillFile('frontend-engineer', 'references/documentation/app-product.md'), 'utf8');
  const serviceTechnical = readFileSync(skillFile('backend-engineer', 'references/documentation/service-technical.md'), 'utf8');
  const serviceEngineering = readFileSync(skillFile('backend-engineer', 'references/documentation/service-engineering.md'), 'utf8');
  const serviceProduct = readFileSync(skillFile('backend-engineer', 'references/documentation/service-product.md'), 'utf8');
  const monorepo = readFileSync(skillFile('workspace-engineer', 'references/monorepo.md'), 'utf8');
  const dependencies = readFileSync(skillFile('workspace-engineer', 'references/dependencies.md'), 'utf8');
  const qualityGates = readFileSync(join(root, schema, 'references/testing/quality-gates.md'), 'utf8');
  const artTesting = readFileSync(skillFile('art-director', 'references/testing.md'), 'utf8');
  assert.match(docs, /Zensical/);
  assert.match(docs, /docs_dir/);
  assert.match(docs, /content/);
  assert.match(docs, /scheme = "slate"/);
  assert.match(docs, /first-visit default/);
  assert.match(docs, /Do not select the first palette from `prefers-color-scheme`/);
  assert.match(docs, /platform:docs/);
  assert.match(docs, /technical\//);
  assert.match(docs, /engineering\//);
  assert.match(docs, /product\//);
  assert.match(docs, /docs\/content\/workspace\//);
  assert.match(docs, /Do not create `packages\/docs`/);
  assert.match(docs, /may link `\/docs`/);
  assert.match(docs, /non-production/);
  assert.match(docs, /nav = \[/);
  assert.match(docs, /\{ "Workspace" = "workspace\/index\.md" \}/);
  assert.match(docs, /Do not write `\[project\.nav\]`/);
  assert.match(docs, /sidebar shows `none`/);
  assert.match(docs, /A successful `zensical build` alone does not pass/);
  assert.match(docs, /Fill every heading in the matching template/);
  assert.match(docs, /Link the generated OpenAPI document, Storybook and package READMEs/);
  assert.match(docs, /Do not paste those artifacts/);
  assert.match(docs, /heading filled only with a command, path or name is `FAILED`/);
  assert.match(docs, /Do not open unused templates/);
  assert.match(docs, /\[home\.md\]\(home\.md\)/);
  assert.match(docs, /\[workspace\.md\]\(workspace\.md\)/);
  assert.match(docs, /frontend-engineer/);
  assert.match(docs, /backend-engineer/);
  assert.doesNotMatch(docs, /# <workspace name>/);
  assert.equal(existsSync(join(root, schema, 'references/architecture/docs.md')), false);
  assert.match(home, /# <workspace name>/);
  assert.match(home, /## Documentation/);
  assert.match(workspace, /## Shared libraries/);
  assert.match(workspace, /## Frontend libraries/);
  assert.match(workspace, /## Backend libraries/);
  assert.match(appTechnical, /# <app-name> technical/);
  assert.match(appTechnical, /## Consumed APIs/);
  assert.match(appEngineering, /# <app-name> engineering/);
  assert.match(appProduct, /# <app-name> product/);
  assert.match(appProduct, /## Main flows/);
  assert.match(serviceTechnical, /# <service-name> technical/);
  assert.match(serviceTechnical, /## HTTP and OpenAPI/);
  assert.match(serviceTechnical, /## Persistence/);
  assert.match(serviceEngineering, /# <service-name> engineering/);
  assert.match(serviceEngineering, /## Contracts/);
  assert.match(serviceProduct, /# <service-name> product/);
  assert.match(serviceProduct, /## Observable behavior/);
  assert.doesNotMatch(docs, /root `packages\/docs`/);
  assert.match(bootstrap, /Do not write `\[project\.nav\]`/);
  assert.match(monorepo, /docs\//);
  assert.match(dependencies, /platform:docs/);
  assert.match(docs, /pnpm nx build docs/);
  assert.match(docs, /Labels must be the page or section titles/);
  assert.match(docs, /successful `zensical build` alone does not pass/);
  assert.match(docs, /template headings/);
  assert.match(naming, /Zensical/);
  assert.match(packages, /@nestjs\/swagger/);
  assert.match(designSystem, /primitive/i);
  assert.match(designSystem, /product/i);
  assert.match(designSystem, /## Minimum primitives/);
  for (const name of ['Button', 'Link', 'Card', 'Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Alert']) {
    assert.match(designSystem, new RegExp(`\\b${name}\\b`));
  }
  assert.match(designSystem, /OnPush/);
  assert.match(designSystem, /WCAG 2\.2 AA/);
  assert.match(designSystem, /interaction and keyboard test/);
  assert.match(designSystem, /missing or is a stub/);
  assert.match(designSystem, /Dialog or Tabs/);
  assert.match(prompts.impact, /minimum catalog/);
  assert.match(prompts.design, /minimum catalog/);
  assert.match(prompts.tasks, /art-director/);
  assert.match(frontend, /@angular\/localize/);
  assert.match(frontend, /modules\/<module>\//);
  assert.match(frontend, /├── pages\/<page>\//);
  assert.match(frontend, /provide-<module>\.ts/);
  assert.match(frontend, /Register each `provide-<module>\.ts` once/);
  assert.match(frontend, /withCredentials/);
  assert.match(frontend, /text\/html/);
  for (const card of ['domain.md', 'application.md', 'infrastructure.md', 'state.md', 'ui.md']) {
    assert.equal(existsSync(skillFile('frontend-engineer', `references/${card}`)), true, `${card} must exist`);
    assert.match(frontendSkill, new RegExp(card.replace('.', '\\.')));
  }
  assert.match(frontendSkill, /Angular 22/);
  assert.match(frontendSkill, /pause/);
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-module/);
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-page/);
  assert.match(frontendSkill, /pnpm nx g @nx-clean-architecture\/plugin:angular-command/);
  assert.match(frontendSkill, /tools\/nx-clean-architecture\/package.json/);
  assert.doesNotMatch(frontendSkill, /pnpm nx g @nx\/angular:component/);
  assert.match(frontend, /Angular 22/);
  assert.match(frontendUi, /Signal Forms/);
  assert.match(frontendUi, /@angular\/forms\/signals/);
  assert.match(frontendUi, /\[formField\]/);
  assert.match(frontendState, /NgRx/);
  assert.match(frontendState, /already uses/);
  assert.match(frontendInfrastructure, /generated clients/);
  assert.match(frontendInfrastructure, /httpResource/);
  assert.match(frontendInfrastructure, /firstValueFrom/);
  assert.match(frontendDomain, /Promise<Result/);
  assert.match(frontendApplication, /CreateCustomerCommand/);
  assert.match(frontendTesting, /Signal Form/);
  assert.doesNotMatch(frontend, /domains\/<domain>\//);
  assert.doesNotMatch(frontend, /provide-<domain>\.ts/);
  assert.doesNotMatch(frontend, /<domain>\.module\.ts/);
  assert.doesNotMatch(frontend, /<module>\.module\.ts/);
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:angular-application/);
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:nest-service/);
  assert.match(monorepo, /pnpm nx g @nx-clean-architecture\/plugin:docs/);
  assert.doesNotMatch(monorepo, /pnpm nx g @nx\/angular:application/);
  assert.doesNotMatch(monorepo, /Post-generate checklist/);
  assert.match(microservices, /\/docs-json/);
  assert.match(microservices, /outside production/);
  assert.match(microservices, /module folder/);
  assert.match(frontendTesting, /@nx\/playwright/);
  assert.match(frontendTesting, /workers: 1/);
  assert.match(designSystem, /outDir/);
  assert.match(designSystem, /noEmit: true/);
  assert.match(artTesting, /minimum catalog/);
  assert.match(artTesting, /Storybook/);
  assert.match(microservices, /forRootAsync/);
  const schemaYaml = readFileSync(join(root, schema, 'schema.yaml'), 'utf8');
  assert.match(schemaYaml, /^version: 26$/m);
  assert.match(packages, /ng-openapi/);
  assert.match(packages, /mergeExternals/);
  const typescript = readFileSync(join(root, schema, 'references/conventions/typescript.md'), 'utf8');
  const errorHandling = readFileSync(join(root, schema, 'references/conventions/error-handling.md'), 'utf8');
  assert.match(frontend, /typescript-sync/);
  assert.match(frontend, /tsconfig\.typecheck\.json/);
  assert.doesNotMatch(typescript, /typescript-sync/);
  assert.doesNotMatch(qualityGates, /pnpm nx build docs|minimum catalog|Storybook/);
  assert.doesNotMatch(errorHandling, /NestJS|Angular/);
  assert.match(frontendInfrastructure, /Unknown outages stay technical failures/);
  assert.match(backendHttp, /global exception filter/);
  assert.match(events, /Redis/);
  assert.match(events, /NestJS microservices/);
  assert.match(prompts.tasks, /frontend-design/);
  assert.doesNotMatch(prompts.tasks, /ui-ux-pro-max/);
  assert.match(prompts.tasks, /packages\/frontend\/ui/);
  assert.match(apply.instruction, /frontend-design/);
  assert.doesNotMatch(apply.instruction, /ui-ux-pro-max/);
  assert.match(apply.instruction, /Do not invent tokens or UI/);
  assert.match(apply.instruction, /bin\/check-change\.mjs/);
  assert.match(apply.instruction, /bin\/check-tasks\.mjs/);
  assert.match(apply.instruction, /bin\/archive-change\.mjs/);
  assert.match(apply.instruction, /does not dispatch workers/);
  assert.match(apply.instruction, /references\/parallelization\.md/);
  assert.match(apply.instruction, /references\/conventions\/git\.md/);
  assert.match(apply.instruction, /one Git commit for that task/);
  assert.match(apply.instruction, /Conventional Commits/);
  assert.match(apply.instruction, /Do not squash a wave into one commit/);
  assert.match(apply.operationGuidance.join('\n'), /one Git commit for that task/);
  assert.match(apply.operationGuidance.join('\n'), /Conventional Commits/);
  assert.match(apply.operationGuidance.join('\n'), /Nx project name/);
  assert.match(apply.context, /Zensical/);
  const parallelization = readFileSync(join(root, schema, 'references/parallelization.md'), 'utf8');
  assert.match(parallelization, /conventions\/git\.md/);
  assert.match(parallelization, /Skill:/);
  const git = readFileSync(join(root, schema, 'references/conventions/git.md'), 'utf8');
  assert.match(git, /^# .+\n[\s\S]*\S/);
  assert.match(git, /Conventional Commits/);
  assert.match(git, /<type>\(<nx-project>/);
  assert.match(git, /comma-separated/);
  assert.match(git, /Nx project `name`/);
  assert.match(git, /Each tracked task is one Git commit/);
  assert.match(git, /Do not squash a wave/);
  assert.match(git, /Do not skip hooks/);

  const archive = json('instructions', 'archive', '--change', 'routing');
  assert.match(archive.context, /nx-clean-architecture stack/);
  assert.ok(Array.isArray(archive.operationGuidance));
  assert.match(archive.operationGuidance.join('\n'), /verification\.md/);
  assert.match(archive.operationGuidance.join('\n'), /PENDING, BLOCKED or FAILED/);
  assert.match(archive.instruction ?? archive.operationGuidance.join('\n'), /archive-change\.mjs/);
  assert.equal(archive.lifecycle.before[0].id, 'review-verification');
});
