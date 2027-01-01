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

const TEMPLATE_ROOTS: Record<string, string> = {
  'angular-application': '../generators/angular/angular-application/templates',
  'api-client': '../generators/api-client/templates',
  backend: '../generators/nest/shared/templates',
  docs: '../generators/docs/templates',
  frontend: '../generators/angular/shared/templates',
  'nest-microservice': '../generators/nest/nest-microservice/templates',
};

export function libTemplate(relativePath: string): string {
  const [group] = relativePath.split('/');
  const root = TEMPLATE_ROOTS[group];
  if (!root) {
    throw new Error(`Unknown template group: ${group}`);
  }
  const rest = relativePath.slice(group.length + 1);
  return join(dirname(fileURLToPath(import.meta.url)), root, rest);
}