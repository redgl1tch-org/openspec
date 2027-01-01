import { <%= errorType %> } from './<%= moduleName %>.errors';

describe('<%= errorType %>', () => {
  it('is defined', () => {
    const value: <%= errorType %> = { code: 'unexpected' } as <%= errorType %>;
    expect(value).toBeDefined();
  });
});
