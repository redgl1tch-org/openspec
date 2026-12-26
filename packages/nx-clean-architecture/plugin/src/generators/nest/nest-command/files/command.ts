import type { Result } from '<%= resultImport %>';
import type { <%= entityClass %> } from '../../domain/<%= repository %>';
import type { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export interface <%= useCase %>Input {
  readonly entity: <%= entityClass %>;
}

export type <%= useCase %>Output = <%= entityClass %>;

export class <%= useCase %>Command {
  constructor(private readonly <%= repository %>s: <%= repositoryClass %>) {}

  async exec(input: <%= useCase %>Input): Promise<Result<<%= useCase %>Output, <%= errorType %>>> {
    return this.<%= repository %>s.save(input.entity);
  }
}
