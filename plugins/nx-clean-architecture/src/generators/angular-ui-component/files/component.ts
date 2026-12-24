import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-<%= name %>',
  templateUrl: './<%= name %>.component.html',
  styleUrl: './<%= name %>.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <%= componentClass %> {
  readonly value = input('');
  readonly changed = output<string>();
}
