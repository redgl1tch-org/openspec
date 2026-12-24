import { inject } from '@angular/core';
import type { Result } from '<%= resultImport %>';
import * as generatedClient from '<%= clientImport %>';
import { <%= model %>Repository } from '../../domain/<%= name %>.repository';
import type { <%= model %> } from '../../domain/<%= name %>.model';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { toDomain, toDto } from './<%= name %>.mapper';

void generatedClient;
void toDomain;
void toDto;

export class <%= model %>HttpRepository extends <%= model %>Repository {
  private readonly api = inject(Object);

  async findById(_id: string): Promise<Result<<%= model %>, <%= errorType %>>> {
    throw new Error('<%= model %>HttpRepository.findById is not implemented');
  }
}
