#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const changeIndex = args.indexOf('--change');
const change = changeIndex === -1 ? '' : args[changeIndex + 1] ?? '';
if (!change) {
  console.error('Usage: archive-change.mjs --change <id> [--yes]');
  process.exit(1);
}

const checker = join(dirname(fileURLToPath(import.meta.url)), 'check-change.mjs');
const checked = spawnSync(process.execPath, [checker, '--change', change, '--for', 'archive'], {
  encoding: 'utf8',
  stdio: 'inherit',
});
if (checked.status !== 0) process.exit(checked.status ?? 1);

const archiveArgs = ['archive', change];
if (args.includes('--yes')) archiveArgs.push('--yes');
const archived = spawnSync('openspec', archiveArgs, { encoding: 'utf8', stdio: 'inherit' });
process.exit(archived.status ?? 1);
