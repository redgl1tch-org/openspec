import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tempDir } from './fs.ts';
import { runOpenSpec } from './openspec.ts';
import { exampleConfigPath, schemaRoot, skillsRoot } from './repo.ts';

export const schema = 'openspec/schemas/nx-clean-architecture';

const skillNames = ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director'];

export function consumer(name: string) {
  const root = tempDir('nx-schema-');
  const dir = join(root, 'openspec/changes', name);

  function run(...args: string[]) {
    const result = runOpenSpec(root, ...args);
    if (result.status !== 0) {
      throw new Error(`openspec ${args.join(' ')}: ${result.stderr}\n${result.stdout}`);
    }
    return result.stdout;
  }

  function put(file: string, text: string) {
    const path = join(dir, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }

  run('init', '--tools', 'none');
  cpSync(schemaRoot(), join(root, schema), { recursive: true });
  cpSync(exampleConfigPath(), join(root, 'openspec/config.yaml'));
  mkdirSync(join(root, '.agents/skills'), { recursive: true });
  for (const skillName of skillNames) {
    cpSync(join(skillsRoot(), skillName), join(root, '.agents/skills', skillName), { recursive: true });
  }
  run('new', 'change', name);
  return { root, dir, put, run, json: (...args: string[]) => JSON.parse(run(...args, '--json')) };
}
