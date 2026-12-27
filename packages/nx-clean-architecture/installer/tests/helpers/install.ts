import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { installerPath, repoRoot } from './repo.ts';

export function runInstall(cwd: string, env: NodeJS.ProcessEnv, args: string[] = []) {
  return spawnSync('bash', [installerPath(), ...args], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      ...env,
      OPENSPEC_TELEMETRY: '0',
    },
  });
}

export function installEnv(bin: string, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    PATH: `${bin}:${process.env.PATH}`,
    OPENSPEC_SCHEMAS_SOURCE: repoRoot(),
    OPENSPEC_SKIP_CLI_UPDATE: '1',
    OPENSPEC_SKIP_GUM_INSTALL: '1',
    OPENSPEC_YES: '1',
    ...extra,
  };
}

export function assertInstallSucceeded(result: ReturnType<typeof runInstall>): void {
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

export function readCommandLog(log: string): string {
  return readFileSync(log, 'utf8');
}
