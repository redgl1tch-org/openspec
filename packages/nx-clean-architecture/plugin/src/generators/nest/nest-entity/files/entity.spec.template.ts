import { describe, expect, it } from 'vitest';
import { <%= className %> } from './<%= name %>';

describe('<%= className %>', () => {
  it('creates an entity with its id', () => {
    const entity = <%= className %>.create('entity-1');

    expect(entity.id).toBe('entity-1');
  });
});
