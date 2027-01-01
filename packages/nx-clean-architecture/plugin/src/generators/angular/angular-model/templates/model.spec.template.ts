import { <%= model %> } from './<%= name %>.model';

describe('<%= model %>', () => {
  it('creates a valid model', () => {
    const model: <%= model %> = { id: 'entity-1' };
    expect(model.id).toBe('entity-1');
  });
});
