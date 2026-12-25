import { spawnSync } from 'node:child_process';

const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('NX_')));
const result = spawnSync(process.execPath, process.argv.slice(2), {
  cwd: process.cwd(),
  env,
  stdio: 'inherit',
});

if (result.error) {
  process.stderr.write(`${result.error.message}\n`);
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 1;
}
