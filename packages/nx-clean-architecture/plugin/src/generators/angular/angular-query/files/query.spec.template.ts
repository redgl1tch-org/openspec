import { <%= useCase %>Query } from './<%= name %>.qry';

describe('<%= useCase %>Query', () => {
  it('is defined', () => {
    expect(<%= useCase %>Query).toBeDefined();
  });
});
