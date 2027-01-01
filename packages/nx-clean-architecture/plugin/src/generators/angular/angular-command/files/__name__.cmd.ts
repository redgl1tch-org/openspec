import type { Result } from '<%= resultImport %>';
import { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export interface <%= useCase %>Input {}

export interface <%= useCase %>Output {}

export class <%= useCase %>Command {
  constructor(private readonly <%= repositoryCamel %>s: <%= repositoryClass %>) {}

  async exec(_input: <%= useCase %>Input): Promise<Result<<%= useCase %>Output, <%= errorType %>>> {
    throw new Error('<%= useCase %>Command.exec is not implemented');
  }
}
