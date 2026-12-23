import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { consumer, schema } from './consumer.mjs';

const routes = {
  proposal: [],
  impact: ['architecture/monorepo', 'architecture/packages', 'architecture/design-system', 'architecture/docs', 'architecture/events', 'conventions/dependencies'],
  'scope-approval': [],
  specs: [],
  design: ['architecture/frontend', 'architecture/design-system', 'architecture/microservices', 'architecture/packages',
    'architecture/docs', 'architecture/events', 'conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
  verification: ['testing/frontend', 'testing/backend', 'testing/tdd', 'testing/quality-gates'],
  tasks: ['testing/tdd', 'parallelization', 'conventions/git'],
  'implementation-approval': [],
};

const changeTypeGuides = ['change-types/bootstrap', 'change-types/feature', 'change-types/bugfix', 'change-types/refactor'];

test('rendered prompts route to guidance in the installed schema and preserve approval gates', t => {
  const { root, json, put } = consumer(t, 'routing');
  const prompts = {};
  const contexts = {};
  for (const [id, keys] of Object.entries(routes)) {
    const rendered = json('instructions', id, '--change', 'routing');
    prompts[id] = rendered.instruction;
    contexts[id] = rendered.context;
    assert.equal(rendered.template.match(/^# /gm)?.length, 1, `${id} has one document title`);
    if (id === 'proposal') {
      assert.match(rendered.instruction, /openspec schema which nx-clean-architecture --json/);
      assert.match(rendered.instruction, /references\/change-types\//);
    } else if (keys.length > 0) {
      assert.match(rendered.instruction, /openspec schema which nx-clean-architecture --json/);
    }
    for (const key of keys) {
      const path = `references/${key}.md`;
      assert.ok(rendered.instruction.includes(path), `${id} must route to ${path}`);
      assert.match(readFileSync(join(root, schema, path), 'utf8'), /^# .+\n[\s\S]*\S/);
    }
    const file = id === 'specs' ? 'specs/customers/spec.md' : `${id}.md`;
    put(file, id === 'tasks' ? '- [ ] 1.1 Check routing\n' : rendered.template);
  }
  for (const key of changeTypeGuides) {
    const path = `references/${key}.md`;
    assert.match(readFileSync(join(root, schema, path), 'utf8'), /^# .+\n[\s\S]*\S/);
  }
  assert.match(readFileSync(join(root, schema, 'references/README.md'), 'utf8'), /openspec schema which nx-clean-architecture --json/);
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
  assert.match(apply.context, /Angular applications/);
  assert.match(apply.context, /NestJS microservices/);

  assert.match(prompts.proposal, /stack from project context/);
  for (const id of ['proposal', 'impact', 'design']) {
    assert.match(contexts[id], /Angular applications/);
    assert.match(contexts[id], /NestJS microservices/);
    assert.match(contexts[id], /MikroORM/);
    assert.match(contexts[id], /PostgreSQL/);
    assert.match(contexts[id], /typed Result\s+contracts/);
    assert.match(contexts[id], /generated from OpenAPI/);
    assert.doesNotMatch(prompts[id], /Angular applications, NestJS microservices/);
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
  assert.match(prompts.tasks, /one Git commit boundary/);
  assert.match(prompts.tasks, /references\/conventions\/git\.md/);
  assert.match(prompts.tasks, /Conventional Commits/);
  assert.match(prompts.tasks, /check-tasks\.mjs/);
  assert.match(prompts.impact, /Result packages/);
  assert.match(prompts.impact, /generated clients/);
  assert.match(prompts.impact, /Do not copy example project names/);
  assert.match(prompts.impact, /packages\/frontend\/design-system/);
  assert.match(prompts.impact, /packages\/frontend\/ui/);
  assert.match(prompts.impact, /references\/architecture\/docs\.md/);
  assert.match(prompts.impact, /docs\//);
  assert.match(prompts.impact, /Zensical/);
  assert.match(prompts.design, /references\/architecture\/docs\.md/);
  assert.match(prompts.verification, /references\/architecture\/docs\.md/);
  assert.match(prompts.tasks, /docs\/content/);
  assert.match(prompts.design, /design-system/);
  assert.match(prompts.impact, /references\/architecture\/events\.md/);
  assert.match(prompts.design, /references\/architecture\/events\.md/);
  assert.match(prompts.design, /Omit empty sections/);
  const tdd = readFileSync(join(root, schema, 'references/testing/tdd.md'), 'utf8');
  const backend = readFileSync(join(root, schema, 'references/testing/backend.md'), 'utf8');
  const frontend = readFileSync(join(root, schema, 'references/architecture/frontend.md'), 'utf8');
  const events = readFileSync(join(root, schema, 'references/architecture/events.md'), 'utf8');
  assert.match(tdd, /unit runner of that project's Nx `?test`? target/i);
  assert.doesNotMatch(tdd, /Use Vitest for colocated `\*\.spec\.ts` unit tests/);
  assert.match(backend, /Nx `?test`? target/);
  assert.match(backend, /decorator metadata/);
  assert.match(backend, /unplugin-swc/);
  assert.match(backend, /Testcontainers/);
  assert.match(backend, /PostgreSQL/);
  assert.match(backend, /\/docs-json/);
  assert.match(backend, /NODE_ENV=production/);
  assert.match(backend, /404/);
  const frontendTesting = readFileSync(join(root, schema, 'references/testing/frontend.md'), 'utf8');
  assert.match(frontendTesting, /playwright\.config/);
  assert.match(frontendTesting, /primitive/i);
  assert.match(frontendTesting, /minimum catalog/);
  assert.match(frontendTesting, /design-system\.md/);
  assert.match(frontendTesting, /PostgreSQL/);
  assert.match(frontendTesting, /DATABASE_URL/);
  const microservices = readFileSync(join(root, schema, 'references/architecture/microservices.md'), 'utf8');
  const packages = readFileSync(join(root, schema, 'references/architecture/packages.md'), 'utf8');
  const designSystem = readFileSync(join(root, schema, 'references/architecture/design-system.md'), 'utf8');
  const naming = readFileSync(join(root, schema, 'references/conventions/naming.md'), 'utf8');
  assert.match(packages, /workspace package/);
  assert.match(microservices, /modules\/<module>\//);
  assert.match(microservices, /core\/persistence\//);
  assert.match(microservices, /@nestjs\/swagger/);
  assert.match(microservices, /\/docs-json/);
  assert.match(microservices, /SwaggerModule\.setup\('docs'/);
  assert.match(microservices, /NODE_ENV/);
  assert.match(microservices, /setGlobalPrefix/);
  const bootstrap = readFileSync(join(root, schema, 'references/change-types/bootstrap.md'), 'utf8');
  assert.match(bootstrap, /\/docs/);
  assert.match(bootstrap, /microservices\.md/);
  assert.doesNotMatch(microservices, /domains\/<domain>\//);
  assert.match(packages, /packages\/shared\/arch/);
  assert.match(packages, /primitive/i);
  assert.match(packages, /Do not create `packages\/shared\/result`/);
  assert.match(packages, /ng-openapi/);
  const docs = readFileSync(join(root, schema, 'references/architecture/docs.md'), 'utf8');
  const monorepo = readFileSync(join(root, schema, 'references/architecture/monorepo.md'), 'utf8');
  const dependencies = readFileSync(join(root, schema, 'references/conventions/dependencies.md'), 'utf8');
  const qualityGates = readFileSync(join(root, schema, 'references/testing/quality-gates.md'), 'utf8');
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
  assert.doesNotMatch(docs, /root `packages\/docs`/);
  assert.match(bootstrap, /Do not write `\[project\.nav\]`/);
  assert.match(monorepo, /docs\//);
  assert.match(dependencies, /platform:docs/);
  assert.match(qualityGates, /pnpm nx build docs/);
  assert.match(qualityGates, /built sidebar labels/);
  assert.match(qualityGates, /successful docs build alone is not PASSED/);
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
  assert.match(prompts.tasks, /catalog from `references\/architecture\/design-system\.md`/);
  assert.match(naming, /@angular\/localize/);
  assert.match(frontend, /@angular\/localize/);
  assert.match(frontend, /modules\/<module>\//);
  assert.match(frontend, /├── pages\/<page>\//);
  assert.match(frontend, /provide-<module>\.ts/);
  assert.match(frontend, /Register each `provide-<module>\.ts` once/);
  assert.match(frontend, /withCredentials/);
  assert.match(frontend, /text\/html/);
  assert.doesNotMatch(frontend, /domains\/<domain>\//);
  assert.doesNotMatch(frontend, /provide-<domain>\.ts/);
  assert.doesNotMatch(frontend, /<domain>\.module\.ts/);
  assert.doesNotMatch(frontend, /<module>\.module\.ts/);
  assert.match(monorepo, /pnpm nx g @nx\/angular:application/);
  assert.match(monorepo, /Post-generate checklist/);
  assert.match(monorepo, /\/docs-json/);
  assert.match(monorepo, /outside production/);
  assert.match(frontendTesting, /@nx\/playwright/);
  assert.match(frontendTesting, /workers: 1/);
  assert.match(designSystem, /outDir/);
  assert.match(designSystem, /noEmit: true/);
  assert.match(microservices, /forRootAsync/);
  const schemaYaml = readFileSync(join(root, schema, 'schema.yaml'), 'utf8');
  assert.match(schemaYaml, /^version: 16$/m);
  assert.match(packages, /ng-openapi/);
  assert.match(packages, /mergeExternals/);
  const typescript = readFileSync(join(root, schema, 'references/conventions/typescript.md'), 'utf8');
  assert.match(typescript, /typescript-sync/);
  assert.match(typescript, /tsconfig\.typecheck\.json|typecheck/);
  assert.match(qualityGates, /typecheck/);
  assert.match(qualityGates, /minimum catalog/);
  assert.match(events, /Redis/);
  assert.match(events, /NestJS microservices/);
  assert.match(prompts.tasks, /ui-ux-pro-max/);
  assert.match(prompts.tasks, /packages\/frontend\/ui/);
  assert.match(apply.instruction, /ui-ux-pro-max/);
  assert.match(apply.instruction, /Do not invent tokens or UI/);
  assert.match(apply.instruction, /bin\/check-change\.mjs/);
  assert.match(apply.instruction, /bin\/check-tasks\.mjs/);
  assert.match(apply.instruction, /bin\/archive-change\.mjs/);
  assert.match(apply.instruction, /does not dispatch workers/);
  assert.match(apply.instruction, /references\/parallelization\.md/);
  assert.match(apply.instruction, /references\/conventions\/git\.md/);
  assert.match(apply.instruction, /guides selected in `design\.md` and `verification\.md`/);
  assert.match(apply.instruction, /one Git commit for that task/);
  assert.match(apply.instruction, /Conventional Commits/);
  assert.match(apply.instruction, /Do not squash a wave into one commit/);
  assert.match(apply.operationGuidance.join('\n'), /one Git commit for that task/);
  assert.match(apply.operationGuidance.join('\n'), /Conventional Commits/);
  assert.match(apply.operationGuidance.join('\n'), /Nx project name/);
  assert.match(apply.context, /Zensical/);
  const parallelization = readFileSync(join(root, schema, 'references/parallelization.md'), 'utf8');
  assert.match(parallelization, /conventions\/git\.md/);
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
