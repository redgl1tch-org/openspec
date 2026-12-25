import type { Result } from '<%= resultImport %>';
import type { <%= entity %> } from './<%= name %>';
import type { <%= errorType %> } from './<%= moduleName %>.errors';

export abstract class <%= entity %>Repository {
  abstract findById(id: string): Promise<Result<<%= entity %>, <%= errorType %>>>;
  abstract save(entity: <%= entity %>): Promise<Result<<%= entity %>, <%= errorType %>>>;
}
