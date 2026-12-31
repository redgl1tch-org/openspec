import type { Result } from '<%= resultImport %>';
import type { <%= entityClass %> } from '../../domain/<%= repository %>';
import type { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export interface <%= useCase %>Input {
  readonly id: string;
}

export type <%= useCase %>Output = <%= entityClass %>;

export class <%= useCase %>Query {
  constructor(private readonly <%= repositoryCamel %>s: <%= repositoryClass %>) {}

  async exec(input: <%= useCase %>Input): Promise<Result<<%= useCase %>Output, <%= errorType %>>> {
    return this.<%= repositoryCamel %>s.findById(input.id);
  }
}
