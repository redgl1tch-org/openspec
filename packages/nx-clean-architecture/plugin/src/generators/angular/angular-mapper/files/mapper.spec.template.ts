import { <%= model %> } from '../../domain/<%= name %>.model';
import { toDomain, toDto } from './<%= name %>.mapper';

describe('<%= model %> persistence mapper', () => {
  it('maps DTOs to domain models', () => {
    expect(toDomain({ id: 'entity-1' })).toEqual({ id: 'entity-1' });
  });

  it('maps domain models to DTOs', () => {
    const model: <%= model %> = { id: 'entity-1' };
    expect(toDto(model)).toEqual({ id: 'entity-1' });
  });
});
