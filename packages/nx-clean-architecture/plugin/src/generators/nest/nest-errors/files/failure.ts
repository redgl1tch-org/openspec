import { InternalServerErrorException } from '@nestjs/common';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';

export function <%= mapper %>(_error: <%= errorType %>): InternalServerErrorException {
  return new InternalServerErrorException();
}
