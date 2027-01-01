import { TestBed } from '@angular/core/testing';
import { <%= facade %> } from './<%= moduleName %>.facade';

describe('<%= facade %>', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [<%= facade %>],
    });
  });

  it('creates the facade', () => {
    const facade = TestBed.inject(<%= facade %>);
    expect(facade).toBeTruthy();
  });
});
