import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const installer = join(repo, 'install.sh');

function tempDir(t, prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function writeNxRoot(root) {
  writeFileSync(join(root, 'nx.json'), '{}\n');
  writeFileSync(join(root, 'package.json'), '{"name":"consumer","nx":{}}\n');
}

function stubBin(dir, name, source) {
  const path = join(dir, name);
  writeFileSync(path, source);
  chmodSync(path, 0o755);
  return path;
}

function fakeTools(t) {
  const bin = tempDir(t, 'openspec-install-bin-');
  const log = join(bin, 'commands.log');
  writeFileSync(log, '');

  stubBin(bin, 'npx', `#!/usr/bin/env bash
set -euo pipefail
printf 'npx %s\\n' "$*" >> "${log}"
if [[ "\${1:-}" == "skills" && "\${2:-}" == "add" ]]; then
  mkdir -p .agents/skills/openspec-propose
  printf 'name: openspec-propose\\n' > .agents/skills/openspec-propose/SKILL.md
  if [[ "$*" == *"--skill design-system"* ]]; then
    mkdir -p .agents/skills/design-system
    printf 'name: design-system\\n' > .agents/skills/design-system/SKILL.md
  fi
  if [[ "$*" == *"--skill frontend-design"* ]]; then
    mkdir -p .agents/skills/frontend-design
    printf 'name: frontend-design\\n' > .agents/skills/frontend-design/SKILL.md
  fi
  exit 0
fi
echo "unexpected npx invocation: $*" >&2
exit 1
`);

  stubBin(bin, 'pnpm', `#!/usr/bin/env bash
set -euo pipefail
printf 'pnpm %s\\n' "$*" >> "${log}"
exit 0
`);

  stubBin(bin, 'pnpx', `#!/usr/bin/env bash
set -euo pipefail
printf 'pnpx %s\\n' "$*" >> "${log}"
if [[ "\${1:-}" == "create-nx-workspace@latest" ]]; then
  name="\${2:-}"
  [[ -n "\${name}" ]] || { echo "missing workspace name" >&2; exit 1; }
  mkdir -p "\${name}"
  printf '{}\\n' > "\${name}/nx.json"
  printf '{"name":"%s","nx":{}}\\n' "\${name}" > "\${name}/package.json"
  exit 0
fi
echo "unexpected pnpx invocation: $*" >&2
exit 1
`);

  stubBin(bin, 'gum', `#!/usr/bin/env bash
set -euo pipefail
printf 'gum %s\\n' "$*" >> "${log}"
cmd="\${1:-}"
shift || true
case "\$cmd" in
  style|log)
    while [[ "\${1:-}" == -* ]]; do
      if [[ "\$1" == --level || "\$1" == --foreground || "\$1" == --border || "\$1" == --padding || "\$1" == --margin ]]; then
        shift 2 || true
      else
        shift
      fi
    done
    printf '%s\\n' "\$*"
    ;;
  confirm)
    exit 0
    ;;
  choose)
    if [[ "\$#" -gt 0 ]]; then
      printf '%s\\n' "\$1"
    else
      IFS= read -r first || true
      printf '%s\\n' "\$first"
    fi
    ;;
  spin)
    while [[ "\$#" -gt 0 && "\$1" != "--" ]]; do
      shift
    done
    [[ "\${1:-}" == "--" ]] && shift
    exec "\$@"
    ;;
  *)
    exit 0
    ;;
esac
`);

  return { bin, log };
}

function pathWithoutGum(bin) {
  const parts = `${bin}${delimiter}${process.env.PATH ?? ''}`.split(delimiter);
  return parts.filter(dir => dir && !existsSync(join(dir, 'gum'))).join(delimiter);
}

function runInstall(cwd, env, args = []) {
  return spawnSync('bash', [installer, ...args], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      ...env,
      OPENSPEC_TELEMETRY: '0',
    },
  });
}

function installEnv(bin, extra = {}) {
  return {
    PATH: `${bin}:${process.env.PATH}`,
    OPENSPEC_SCHEMAS_SOURCE: repo,
    OPENSPEC_SKIP_CLI_UPDATE: '1',
    OPENSPEC_SKIP_GUM_INSTALL: '1',
    OPENSPEC_YES: '1',
    ...extra,
  };
}

test('non-interactive install without OPENSPEC_SCHEMA fails and asks for the schema', t => {
  const root = tempDir(t, 'openspec-install-noschema-');
  writeNxRoot(root);
  const { bin } = fakeTools(t);
  const result = runInstall(root, installEnv(bin));
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}\n${result.stdout}`, /OPENSPEC_SCHEMA|schema/i);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), false);
});

test('nx-clean-architecture installs into an existing Nx workspace and keeps other config keys', t => {
  const root = tempDir(t, 'openspec-install-nx-');
  writeNxRoot(root);
  mkdirSync(join(root, 'openspec'), { recursive: true });
  writeFileSync(join(root, 'openspec/config.yaml'), 'schema: spec-driven\ncontext: keep-me\n');
  mkdirSync(join(root, 'openspec/specs'), { recursive: true });
  writeFileSync(join(root, 'openspec/specs/.gitkeep'), '');
  const { bin, log } = fakeTools(t);

  const result = runInstall(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assert.equal(result.status, 0, result.stderr || result.stdout);

  const schema = join(root, 'openspec/schemas/nx-clean-architecture');
  assert.equal(existsSync(join(schema, 'schema.yaml')), true);
  assert.equal(existsSync(join(schema, 'templates/proposal.md')), true);
  assert.equal(existsSync(join(schema, 'references/architecture/monorepo.md')), false);
  assert.equal(existsSync(join(schema, 'references/architecture/events.md')), false);
  assert.equal(existsSync(join(schema, 'references/documentation/docs.md')), false);
  assert.equal(existsSync(join(schema, 'references/conventions/git.md')), true);
  assert.equal(existsSync(join(schema, 'references/architecture/docs.md')), false);
  assert.equal(existsSync(join(schema, 'bin/check-change.mjs')), true);
  assert.equal(existsSync(join(schema, 'bin/check-tasks.mjs')), true);
  assert.equal(existsSync(join(schema, 'bin/archive-change.mjs')), true);
  assert.equal(existsSync(join(schema, 'references/parallelization.md')), true);
  assert.equal(existsSync(join(root, 'tests')), false);
  assert.equal(existsSync(join(root, 'examples')), false);
  assert.equal(existsSync(join(root, 'skills')), false);

  const config = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(config, /^schema: nx-clean-architecture$/m);
  assert.match(config, /keep-me/);
  assert.match(config, /nx-clean-architecture stack/);
  assert.match(config, /^rules:$/m);
  assert.match(config, /^operations:$/m);
  assert.match(config, /^lifecycle:$/m);
  assert.equal(existsSync(join(root, 'openspec/specs/.gitkeep')), true);
  assert.equal(existsSync(join(root, '.agents/skills/openspec-propose/SKILL.md')), true);
  assert.equal(existsSync(join(root, '.agents/skills/design-system/SKILL.md')), true);
  assert.equal(existsSync(join(root, '.agents/skills/frontend-design/SKILL.md')), true);
  for (const name of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    assert.equal(existsSync(join(root, `.agents/skills/${name}/SKILL.md`)), true);
  }
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/package.json')), true);
  assert.equal(
    JSON.parse(readFileSync(join(root, 'tools/nx-clean-architecture/package.json'), 'utf8')).name,
    '@nx-clean-architecture/plugin'
  );
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/src/generators/nest/nest-entity/files/entity.ts')), true);
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/src/lib/templates/frontend/facade.ts')), true);
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture/.nxignore')), true);

  const commands = readFileSync(log, 'utf8');
  assert.match(
    commands,
    /npx skills add Fission-AI\/OpenSpec --copy --skill \* -p -y -q --gitignore/
  );
  assert.match(
    commands,
    /npx skills add https:\/\/github.com\/nextlevelbuilder\/ui-ux-pro-max-skill --skill design-system --copy -p -y -q --gitignore/
  );
  assert.match(
    commands,
    /npx skills add https:\/\/github.com\/anthropics\/skills --skill frontend-design --copy -p -y -q --gitignore/
  );
  assert.match(commands, /^gum /m);
  assert.doesNotMatch(commands, /pnpx create-nx-workspace/);
  assert.match(result.stdout, /nx-clean-architecture/);
  assert.match(result.stdout, /OpenSpec install complete/);
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
  assert.doesNotMatch(result.stdout, /OpenSpec Setup Complete/);
});

test('nx-clean-architecture creates an Nx workspace when the current directory is not Nx', t => {
  const root = tempDir(t, 'openspec-install-create-');
  const { bin, log } = fakeTools(t);
  const result = runInstall(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
      OPENSPEC_NX_NAME: 'created-workspace',
    })
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
  assert.doesNotMatch(result.stdout, /OpenSpec Setup Complete/);

  const created = join(root, 'created-workspace');
  assert.equal(existsSync(join(created, 'nx.json')), true);
  assert.equal(existsSync(join(created, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  const createdConfig = readFileSync(join(created, 'openspec/config.yaml'), 'utf8');
  assert.match(createdConfig, /^schema: nx-clean-architecture$/m);
  assert.match(createdConfig, /^context: \|$/m);
  assert.match(createdConfig, /Angular 22 applications/);
  assert.match(createdConfig, /NestJS 12 microservices/);
  assert.match(createdConfig, /Do not ask which/);
  assert.match(createdConfig, /packages\/frontend\/design-system/);
  assert.match(createdConfig, /frontend-design/);
  assert.match(createdConfig, /frontend-engineer/);
  assert.match(createdConfig, /backend-engineer/);
  assert.match(createdConfig, /workspace-engineer/);
  assert.match(createdConfig, /art-director/);
  assert.match(createdConfig, /Zensical/);
  assert.match(createdConfig, /docs\//);
  assert.match(createdConfig, /^rules:$/m);
  assert.match(createdConfig, /Purpose of 50 or more characters/);
  assert.match(createdConfig, /^operations:$/m);
  assert.match(createdConfig, /Review verification\.md before archiving/);
  assert.match(createdConfig, /^lifecycle:$/m);
  assert.match(createdConfig, /review-verification/);
  assert.equal(existsSync(join(created, '.agents/skills/design-system/SKILL.md')), true);
  assert.equal(existsSync(join(created, '.agents/skills/frontend-design/SKILL.md')), true);
  for (const name of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    assert.equal(existsSync(join(created, `.agents/skills/${name}/SKILL.md`)), true);
  }
  assert.equal(existsSync(join(created, 'tools/nx-clean-architecture/package.json')), true);
  assert.equal(
    JSON.parse(readFileSync(join(created, 'tools/nx-clean-architecture/package.json'), 'utf8')).name,
    '@nx-clean-architecture/plugin'
  );
  assert.equal(existsSync(join(created, 'tools/nx-clean-architecture/src/generators/nest/nest-entity/files/entity.ts')), true);
  assert.equal(existsSync(join(created, 'tools/nx-clean-architecture/src/lib/templates/frontend/facade.ts')), true);
  assert.equal(existsSync(join(created, 'tools/nx-clean-architecture/.nxignore')), true);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), false);
  assert.match(
    readFileSync(log, 'utf8'),
    /pnpx create-nx-workspace@latest created-workspace --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false/
  );
});

test('creates and enters a new Nx workspace even when sibling Nx workspaces already exist', t => {
  const root = tempDir(t, 'openspec-install-siblings-');
  mkdirSync(join(root, 'existing-nx'));
  writeNxRoot(join(root, 'existing-nx'));
  mkdirSync(join(root, 'another-nx'));
  writeNxRoot(join(root, 'another-nx'));
  const { bin, log } = fakeTools(t);
  const result = runInstall(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
      OPENSPEC_NX_NAME: 'created-workspace',
    })
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);

  const created = join(root, 'created-workspace');
  assert.equal(existsSync(join(created, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  assert.equal(existsSync(join(root, 'existing-nx/openspec')), false);
  assert.equal(existsSync(join(root, 'another-nx/openspec')), false);
  assert.match(
    readFileSync(log, 'utf8'),
    /pnpx create-nx-workspace@latest created-workspace --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false/
  );
});

test('non-interactive nx create fails without OPENSPEC_NX_NAME', t => {
  const root = tempDir(t, 'openspec-install-noname-');
  const { bin, log } = fakeTools(t);
  const result = runInstall(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}\n${result.stdout}`, /OPENSPEC_NX_NAME/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /create-nx-workspace/);
});

test('a non-Nx schema skips the Nx workspace check and create-nx-workspace', t => {
  const root = tempDir(t, 'openspec-install-plain-');
  const source = tempDir(t, 'openspec-install-source-');
  const schemaDir = join(source, 'openspec/schemas/plain-workflow');
  mkdirSync(join(schemaDir, 'templates'), { recursive: true });
  writeFileSync(join(schemaDir, 'schema.yaml'), `name: plain-workflow
version: 1
description: Minimal schema for installer tests
artifacts:
  - id: proposal
    generates: proposal.md
    template: proposal.md
    description: Define intent
    requires: []
apply:
  requires: [proposal]
  tracks: proposal.md
`);
  writeFileSync(join(schemaDir, 'templates/proposal.md'), '# Proposal\n');

  const { bin, log } = fakeTools(t);
  const result = runInstall(root, installEnv(bin, {
    OPENSPEC_SCHEMA: 'plain-workflow',
    OPENSPEC_SCHEMAS_SOURCE: source,
  }));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(existsSync(join(root, 'nx.json')), false);
  assert.equal(existsSync(join(root, 'openspec/schemas/plain-workflow/schema.yaml')), true);
  const plainConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(plainConfig, /^schema: plain-workflow$/m);
  assert.doesNotMatch(plainConfig, /Angular 22 applications/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /pnpx create-nx-workspace/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /ui-ux-pro-max-skill/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /anthropics\/skills/);
  assert.equal(existsSync(join(root, '.agents/skills/design-system/SKILL.md')), false);
  assert.equal(existsSync(join(root, '.agents/skills/frontend-design/SKILL.md')), false);
  for (const name of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    assert.equal(existsSync(join(root, `.agents/skills/${name}/SKILL.md`)), false);
  }
});

test('non-interactive install succeeds when gum is missing and gum install is skipped', t => {
  const root = tempDir(t, 'openspec-install-nogum-');
  writeNxRoot(root);
  const { bin } = fakeTools(t);
  rmSync(join(bin, 'gum'));
  const result = runInstall(root, installEnv(bin, {
    PATH: pathWithoutGum(bin),
    OPENSPEC_SCHEMA: 'nx-clean-architecture',
  }));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  const gumlessConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(gumlessConfig, /^schema: nx-clean-architecture$/m);
  assert.match(gumlessConfig, /Angular 22 applications/);
  assert.match(gumlessConfig, /^operations:$/m);
  assert.match(gumlessConfig, /^lifecycle:$/m);
});

test('re-running the installer refreshes the schema and keeps existing specs', t => {
  const root = tempDir(t, 'openspec-install-rerun-');
  writeNxRoot(root);
  const { bin } = fakeTools(t);
  const env = installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' });

  const first = runInstall(root, env);
  assert.equal(first.status, 0, first.stderr || first.stdout);
  const firstConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(firstConfig, /Angular 22 applications/);
  writeFileSync(join(root, 'openspec/specs/keep.md'), 'keep\n');
  writeFileSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml'), 'stale\n');

  const second = runInstall(root, env);
  assert.equal(second.status, 0, second.stderr || second.stdout);
  assert.equal(readFileSync(join(root, 'openspec/specs/keep.md'), 'utf8'), 'keep\n');
  assert.match(
    readFileSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml'), 'utf8'),
    /^name: nx-clean-architecture$/m,
  );
  assert.equal(readFileSync(join(root, 'openspec/config.yaml'), 'utf8'), firstConfig);
});
