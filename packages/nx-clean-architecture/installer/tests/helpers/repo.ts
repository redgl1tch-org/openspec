import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function repoRoot(): string {
  return fileURLToPath(new URL('../../../../../', import.meta.url));
}

export function installerPath(): string {
  return join(repoRoot(), 'packages/nx-clean-architecture/installer/install.sh');
}
