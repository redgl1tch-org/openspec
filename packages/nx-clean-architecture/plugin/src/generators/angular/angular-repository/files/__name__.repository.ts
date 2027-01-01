import type { Result } from '<%= resultImport %>';
import type { <%= model %> } from './<%= name %>.model';
import type { <%= errorType %> } from './<%= moduleName %>.errors';

export abstract class <%= model %>Repository {
  abstract findById(id: string): Promise<Result<<%= model %>, <%= errorType %>>>;
}
