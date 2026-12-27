import { ComponentFixture, TestBed } from '@angular/core/testing';
import { <%= pageClass %> } from './<%= name %>.page';

describe('<%= pageClass %>', () => {
  let fixture: ComponentFixture<<%= pageClass %>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [<%= pageClass %>],
    }).compileComponents();

    fixture = TestBed.createComponent(<%= pageClass %>);
    fixture.detectChanges();
  });

  it('creates the page', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
