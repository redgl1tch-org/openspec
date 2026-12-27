import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { installerPath, repoRoot } from './repo.ts';

const PTY_RUNNER = `
import os, pty, select, sys
cwd = sys.argv[1]
argv = sys.argv[2:]
pid, fd = pty.fork()
if pid == 0:
    os.chdir(cwd)
    os.execvp(argv[0], argv)
chunks = []
while True:
    try:
        ready, _, _ = select.select([fd], [], [], 120)
        if not ready:
            break
        data = os.read(fd, 4096)
        if not data:
            break
        chunks.append(data)
    except OSError:
        break
_, status = os.waitpid(pid, 0)
code = os.WEXITSTATUS(status) if os.WIFEXITED(status) else 1
sys.stdout.buffer.write(b"".join(chunks))
sys.exit(code)
`;

function installProcessEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return {
    ...process.env,
    ...env,
    OPENSPEC_TELEMETRY: '0',
  };
}

export function runInstall(cwd: string, env: NodeJS.ProcessEnv, args: string[] = []) {
  return spawnSync('bash', [installerPath(), ...args], {
    cwd,
    encoding: 'utf8',
    env: installProcessEnv(env),
  });
}

export function runInstallWithTty(cwd: string, env: NodeJS.ProcessEnv, args: string[] = []) {
  return spawnSync('/usr/bin/python3', ['-c', PTY_RUNNER, cwd, 'bash', installerPath(), ...args], {
    encoding: 'utf8',
    env: installProcessEnv(env),
  });
}

export function runInstallPiped(cwd: string, env: NodeJS.ProcessEnv, args: string[] = []) {
  return spawnSync('bash', ['-c', 'cat "$1" | bash -s -- "${@:2}"', 'bash', installerPath(), ...args], {
    cwd,
    encoding: 'utf8',
    env: installProcessEnv(env),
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

export function assertInstallSucceeded(
  result: ReturnType<typeof runInstall> | ReturnType<typeof runInstallWithTty>
): void {
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

export function readCommandLog(log: string): string {
  return readFileSync(log, 'utf8');
}
