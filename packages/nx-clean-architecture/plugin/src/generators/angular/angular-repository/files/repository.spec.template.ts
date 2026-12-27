import type { Result } from '<%= resultImport %>';
import { <%= model %>Repository } from './<%= name %>.repository';

describe('<%= model %>Repository', () => {
  it('is an abstract contract', () => {
    expect(typeof <%= model %>Repository).toBe('function');
  });
});
