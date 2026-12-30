import { copyFile, mkdir, readdir } from 'node:fs/promises';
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
