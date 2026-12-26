import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { onTestFinished } from 'vitest';

export const schema = 'openspec/schemas/nx-clean-architecture';
const schemaSource = 'packages/nx-clean-architecture/schema';

export function consumer(_testContext, name) {
  const root = mkdtempSync(join(tmpdir(), 'nx-schema-'));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'openspec/changes', name);

  function run(...args) {
    const result = spawnSync('openspec', args, {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        OPENSPEC_TELEMETRY: '0',
        XDG_DATA_HOME: join(root, '.data'),
        XDG_CONFIG_HOME: join(root, '.config'),
      },
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(`openspec ${args.join(' ')}: ${result.stderr}\n${result.stdout}`);
    }
    return result.stdout;
  }

  function put(file, text) {
    const path = join(dir, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }

  run('init', '--tools', 'none');
  cpSync(schemaSource, join(root, schema), { recursive: true });
  cpSync('packages/nx-clean-architecture/schema/tests/openspec/examples/config.yaml', join(root, 'openspec/config.yaml'));
  mkdirSync(join(root, '.agents/skills'), { recursive: true });
  for (const skillName of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    cpSync(join('packages/nx-clean-architecture/skills', skillName), join(root, '.agents/skills', skillName), { recursive: true });
  }
  run('new', 'change', name);
  return { root, dir, put, run, json: (...args) => JSON.parse(run(...args, '--json')) };
}
