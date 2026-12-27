import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function repoRoot(): string {
  return fileURLToPath(new URL('../../../../../', import.meta.url));
}

export function schemaRoot(): string {
  return join(repoRoot(), 'packages/nx-clean-architecture/schema');
}

export function skillsRoot(): string {
  return join(repoRoot(), 'packages/nx-clean-architecture/skills');
}

export function testsRoot(): string {
  return join(schemaRoot(), 'tests');
}

export function exampleConfigPath(): string {
  return join(testsRoot(), 'openspec/examples/config.yaml');
}

export function exampleChangePath(name: string): string {
  return join(testsRoot(), 'openspec/examples/changes', name);
}

export function skillFile(name: string, relative = 'SKILL.md'): string {
  return join(skillsRoot(), name, relative);
}
