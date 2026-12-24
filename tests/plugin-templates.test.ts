import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  generatorTemplate,
  libTemplate,
  renderTemplate,
} from '../plugins/nx-clean-architecture/src/lib/render-template.ts';

test('renderTemplate interpolates values', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'hello.ts');
  writeFileSync(path, 'export class <%= className %> {}\n');
  assert.equal(renderTemplate(path, { className: 'Customer' }), 'export class Customer {}\n');
});

test('renderTemplate supports a conditional', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'page.ts');
  writeFileSync(path, '<% if (moduleName) { %>inject<% } else { %>plain<% } %>\n');
  assert.equal(renderTemplate(path, { moduleName: 'customers' }), 'inject\n');
  assert.equal(renderTemplate(path, { moduleName: '' }), 'plain\n');
});

test('renderTemplate supports a loop', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-templates-'));
  const path = join(dir, 'facade.ts');
  writeFileSync(path, '<% for (const name of names) { %><%= name %>\n<% } %>');
  assert.equal(renderTemplate(path, { names: ['a', 'b'] }), 'a\nb\n');
});

test('renderTemplate throws when the template is missing', () => {
  assert.throws(() => renderTemplate('/tmp/does-not-exist-plugin-template.ts', {}), /missing|ENOENT|Template/);
});

test('generatorTemplate resolves files next to the generator module', () => {
  const url = new URL('../plugins/nx-clean-architecture/src/generators/nest/nest-entity/generator.ts', import.meta.url).href;
  assert.match(generatorTemplate(url, 'entity.ts'), /generators\/nest\/nest-entity\/files\/entity\.ts$/);
});

test('libTemplate resolves src/lib/templates', () => {
  assert.match(libTemplate('frontend/facade.ts'), /src\/lib\/templates\/frontend\/facade\.ts$/);
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

test('plugin TypeScript no longer embeds generated workspace source', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../plugins/nx-clean-architecture/src');
  const leftovers = walk(root)
    .filter(path => path.endsWith('.ts') && !path.includes('/files/') && !path.includes('/templates/'))
    .flatMap(path => {
      const source = readFileSync(path, 'utf8');
      return /`export class \$\{|`export type \$\{|`import \{ Module \} from '@nestjs\/common'|JSON\.stringify\(/.test(source)
        ? [path]
        : [];
    });
  assert.deepEqual(leftovers, []);
});
