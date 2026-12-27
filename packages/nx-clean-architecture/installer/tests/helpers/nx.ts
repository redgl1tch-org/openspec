import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function writeNxRoot(root: string): void {
  writeFileSync(join(root, 'nx.json'), '{}\n');
  writeFileSync(join(root, 'package.json'), '{"name":"consumer","nx":{}}\n');
}
