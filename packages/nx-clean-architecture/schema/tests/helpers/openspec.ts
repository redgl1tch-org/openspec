import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

export function openspecEnv(cwd: string): NodeJS.ProcessEnv {
  return {
    ...process.env,
    OPENSPEC_TELEMETRY: '0',
    XDG_DATA_HOME: join(cwd, '.data'),
    XDG_CONFIG_HOME: join(cwd, '.config'),
  };
}

export function runOpenSpec(cwd: string, ...args: string[]) {
  const result = spawnSync('openspec', args, {
    cwd,
    encoding: 'utf8',
    env: openspecEnv(cwd),
  });
  if (result.error) throw result.error;
  return result;
}
