import { ComponentFixture, TestBed } from '@angular/core/testing';
import { <%= componentClass %> } from './<%= name %>.component';

describe('<%= componentClass %>', () => {
  let fixture: ComponentFixture<<%= componentClass %>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [<%= componentClass %>],
    }).compileComponents();

    fixture = TestBed.createComponent(<%= componentClass %>);
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
