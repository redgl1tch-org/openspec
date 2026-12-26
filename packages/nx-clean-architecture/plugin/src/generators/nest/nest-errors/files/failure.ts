import { InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

function assertNever(error: never): never {
  throw new Error(`Unhandled <%= errorType %>: ${JSON.stringify(error)}`);
}

export function <%= mapper %>(error: <%= errorType %>) {
  switch (error.code) {
    case 'not-found':
      return new NotFoundException();
    case 'unexpected':
      return new InternalServerErrorException();
    default:
      return assertNever(error);
  }
}
