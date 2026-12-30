import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function copyFixtureDirectory(source: string, destination: string): Promise<string[]> {
  await mkdir(destination, { recursive: true });
  const copied: string[] = [];
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const sourcePath = join(source, entry.name);
    const destinationPath = join(destination, entry.name);
    if (entry.isDirectory()) {
      copied.push(...(await copyFixtureDirectory(sourcePath, destinationPath)).map(path => `${entry.name}/${path}`));
      continue;
    }
    if (!entry.isFile()) {
      throw new Error(`Unsupported file type in committed OpenSpec fixture: ${sourcePath}`);
    }
    await copyFile(sourcePath, destinationPath);
    copied.push(entry.name);
  }
  return copied;
}

export async function snapshotFixtureFiles(changeDirectory: string): Promise<Record<string, string>> {
  const digests: Record<string, string> = {};
  const visit = async (directory: string, prefix: string): Promise<void> => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await visit(join(directory, entry.name), relativePath);
      } else if (entry.isFile() && !['tasks.md', 'verification.md', 'implementation-approval.md'].includes(relativePath)) {
        digests[relativePath] = digest(await readFile(join(directory, entry.name), 'utf8'));
      }
    }
  };
  await visit(changeDirectory, '');
  return digests;
}

export function digest(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}
