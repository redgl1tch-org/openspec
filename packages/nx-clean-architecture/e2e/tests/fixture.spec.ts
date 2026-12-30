import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { copyFixtureDirectory } from '../src/lib/fixture.ts';

const fixturePath = fileURLToPath(new URL('../fixtures/nexus-project-management/', import.meta.url));
let temporaryRoot: string | undefined;

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { recursive: true, force: true });
  temporaryRoot = undefined;
});

describe('copyFixtureDirectory', () => {
  it('copies hidden and nested committed artifacts without linking the source files', async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), 'nexus-fixture-test-'));
    const destination = join(temporaryRoot, 'change');

    const copiedFiles = await copyFixtureDirectory(fixturePath, destination);

    expect(copiedFiles).toContain('.openspec.yaml');
    expect(copiedFiles).toContain('specs/nexus-audit/spec.md');
    expect(await readFile(join(destination, 'tasks.md'), 'utf8')).toBe(
      await readFile(join(fixturePath, 'tasks.md'), 'utf8'),
    );

    await writeFile(join(destination, 'tasks.md'), 'changed in isolated workspace');
    expect(await readFile(join(fixturePath, 'tasks.md'), 'utf8')).not.toBe('changed in isolated workspace');
  });
});
