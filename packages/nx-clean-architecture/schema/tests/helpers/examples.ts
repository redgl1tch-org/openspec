import { cpSync } from 'node:fs';
import { exampleChangePath } from './repo.ts';

export function copyExampleChange(dir: string, name: string): void {
  cpSync(exampleChangePath(name), dir, { recursive: true });
}
