import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export function <%= mapper %>(_error: <%= errorType %>): never {
  throw new Error('<%= mapper %> is not implemented');
}
