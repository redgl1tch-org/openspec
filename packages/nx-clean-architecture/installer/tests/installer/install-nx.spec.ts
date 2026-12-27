import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, readCommandLog, runInstall } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('nx-clean-architecture installs into an existing Nx workspace and keeps other config keys', () => {
  const root = tempDir('openspec-install-nx-');
  writeNxRoot(root);
  mkdirSync(join(root, 'openspec'), { recursive: true });
  writeFileSync(join(root, 'openspec/config.yaml'), 'schema: spec-driven\ncontext: keep-me\n');
  mkdirSync(join(root, 'openspec/specs'), { recursive: true });
  writeFileSync(join(root, 'openspec/specs/.gitkeep'), '');
  const { bin, log } = fakeTools();

  const result = runInstall(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assertInstallSucceeded(result);

  const schema = join(root, 'openspec/schemas/nx-clean-architecture');
  assert.equal(existsSync(join(schema, 'schema.yaml')), true);
  assert.equal(existsSync(join(schema, 'tests')), false);
  assert.equal(existsSync(join(schema, 'vitest.config.ts')), false);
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
  assert.equal(existsSync(join(root, 'tools/nx-clean-architecture')), false);
  assert.equal(existsSync(join(root, 'pnpm-workspace.yaml')), false);

  const commands = readCommandLog(log);
  assert.match(commands, /npx skills add Fission-AI\/OpenSpec --copy --skill \* -p -y -q --gitignore/);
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
  assert.match(
    commands,
    /pnpm add -D https:\/\/github\.com\/redgl1tch-org\/openspec\/releases\/download\/nx-plugin-v0\.0\.0-beta\/nx-clean-architecture-plugin-0\.0\.0-beta\.tgz/
  );
  assert.match(result.stdout, /Installing schema nx-clean-architecture\.\.\./);
  assert.match(result.stdout, /Linking nx-clean-architecture plugin\.\.\./);
  assert.match(result.stdout, /nx-clean-architecture/);
  assert.match(result.stdout, /OpenSpec install complete/);
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
  assert.doesNotMatch(result.stdout, /OpenSpec Setup Complete/);
});
