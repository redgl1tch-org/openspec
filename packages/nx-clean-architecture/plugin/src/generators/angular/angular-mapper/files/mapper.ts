import type { <%= model %> } from '../../domain/<%= name %>.model';

export function toDomain(_dto: { id: string }): <%= model %> {
  throw new Error('toDomain is not implemented');
}

export function toDto(_model: <%= model %>): { id: string } {
  throw new Error('toDto is not implemented');
}
