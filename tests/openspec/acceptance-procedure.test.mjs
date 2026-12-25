import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testRoot = dirname(fileURLToPath(import.meta.url));
const repo = join(testRoot, '../..');
const text = readFileSync(join(testRoot, 'acceptance.md'), 'utf8');

test('acceptance procedure follows schema revision 7', () => {
  assert.match(text, /create-nx-workspace@24\.1\.1/);
  assert.match(text, /proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval/);
  assert.match(text, /bin\/check-change\.mjs/);
  assert.match(text, /bin\/check-tasks\.mjs/);
  assert.match(text, /bin\/archive-change\.mjs/);
  assert.match(text, /packages\/frontend\/design-system/);
  assert.match(text, /packages\/frontend\/ui/);
  for (const name of ['Button', 'Link', 'Card', 'Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Alert']) {
    assert.match(text, new RegExp(`\\b${name}\\b`));
  }
  assert.match(text, /provide-<module>\.ts/);
  assert.match(text, /Angular 22/);
  assert.match(text, /Signal Forms/);
  assert.match(text, /module facade/);
  assert.match(text, /src\/app\/pages\/<page>\//);
  assert.match(text, /packages\/shared\/arch/);
  assert.match(text, /@angular\/localize/);
  assert.match(text, /src\/core\/persistence\//);
  assert.match(text, /NestJS 12/);
  assert.match(text, /MikroORM 7/);
  assert.match(text, /Controllers invoke use cases/);
  assert.match(text, /@nestjs\/swagger/);
  assert.match(text, /ng-openapi/);
  assert.match(text, /PostgreSQL/);
  assert.match(text, /@nx\/nest/);
  assert.match(text, /Docker/);
  assert.doesNotMatch(text, /openspec archive change-email/);
  assert.match(text, /Do not use `openspec archive --yes` as the close path/);
  assert.doesNotMatch(text, /run `openspec archive --yes`/);
  assert.match(text, /bin\/archive-change\.mjs --change change-email/);
  assert.match(text, /wrapper with `--yes`/);
  assert.match(text, /Skill:/);
  assert.match(text, /frontend-engineer/);
  assert.match(text, /backend-engineer/);
  assert.match(text, /workspace-engineer/);
  assert.match(text, /art-director/);
});
