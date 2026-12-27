import { inject, Injectable, signal } from '@angular/core';
<% for (const useCase of useCases) { -%>
import { <%= useCase.className %> } from '../../application/<%= useCase.name %>/<%= useCase.name %>.<%= useCase.kind %>';
<% } -%>

@Injectable()
export class <%= facade %> {
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');
  readonly status = this.statusState.asReadonly();
<% for (const useCase of useCases) { -%>
  private readonly <%= useCase.property %> = inject(<%= useCase.className %>);
<% } -%>

<% for (const useCase of useCases) { -%>
  async <%= useCase.property %>(): Promise<void> {
    throw new Error('<%= facade %>.<%= useCase.property %> is not implemented');
  }

<% } -%>
}
