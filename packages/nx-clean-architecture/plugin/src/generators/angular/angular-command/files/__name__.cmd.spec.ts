import { <%= useCase %>Command } from './<%= name %>.cmd';

describe('<%= useCase %>Command', () => {
  it('is defined', () => {
    expect(<%= useCase %>Command).toBeDefined();
  });
});
