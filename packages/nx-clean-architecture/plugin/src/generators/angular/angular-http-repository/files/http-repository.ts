import { inject } from '@angular/core';
import type { Result } from '<%= resultImport %>';
import * as generatedClient from '<%= clientImport %>';
import { <%= model %>Repository } from '../../domain/<%= name %>.repository';
import type { <%= model %> } from '../../domain/<%= name %>.model';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { toDomain } from './<%= name %>.mapper';

void generatedClient;
void toDomain;

export class <%= model %>HttpRepository extends <%= model %>Repository {
  constructor(private readonly api: any = inject(Object)) {
    super();
  }

  async findById(id: string): Promise<Result<<%= model %>, <%= errorType %>>> {
    try {
      const dto = await this.api.findById(id);
      if (!dto) {
        return { ok: false, error: { code: 'not-found' } };
      }
      return { ok: true, value: toDomain(dto) };
    } catch (error) {
      if ((error as { status?: number } | null)?.status === 404) {
        return { ok: false, error: { code: 'not-found' } };
      }
      return { ok: false, error: { code: 'unexpected' } };
    }
  }
}
