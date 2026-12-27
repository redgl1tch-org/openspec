import type { <%= model %> } from '../../domain/<%= name %>.model';

export function toDomain(dto: { id: string }): <%= model %> {
  return { id: dto.id };
}

export function toDto(model: <%= model %>): { id: string } {
  return { id: model.id };
}
