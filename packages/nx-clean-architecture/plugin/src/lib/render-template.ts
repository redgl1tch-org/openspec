import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';

export function renderTemplate(absolutePath: string, data: Record<string, unknown> = {}): string {
  let source: string;
  try {
    source = readFileSync(absolutePath, 'utf8');
  } catch {
    throw new Error(`Template ${absolutePath} is missing`);
  }
  return ejs.render(source, data, { filename: absolutePath, escape: value => value });
}

export function generatorTemplate(moduleUrl: string, fileName: string): string {
  return join(dirname(fileURLToPath(moduleUrl)), 'files', fileName);
}

export function libTemplate(relativePath: string): string {
  return join(dirname(fileURLToPath(import.meta.url)), '..', 'templates', relativePath);
}
