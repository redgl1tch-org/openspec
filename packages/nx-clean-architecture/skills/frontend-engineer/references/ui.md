# UI

Read when this change creates or extends a page, module UI component or form.

## Rules

- Pages own routes, navigation, presentation validation and forms.
- Pages consume facade state and call facade actions. Never call use cases directly.
- Compose module UI and `packages/frontend/ui` primitives. Consult `art-director` and `frontend-design`.
- Module UI stays under `modules/<module>/infrastructure/ui/`, standalone, `OnPush`, `input()` / `output()`, no business, facade or data dependencies.
- New and touched forms use Signal Forms from `@angular/forms/signals`. Convert only the form this change modifies. Do not add template-driven forms.
- Presentation validation stays on the page. Business rules stay in the use case or domain.
- User-facing text uses `@angular/localize`.
- Create pages with `angular-page` and module UI with `angular-ui-component`. Signal Forms stay required on new and touched forms.

## Dependencies

| Unit | May depend on | Must not depend on |
| --- | --- | --- |
| Page | Facade, `packages/frontend/ui`, module `index.ts` | Use cases, repositories, generated clients |
| Module UI | `input()` / `output()`, primitives | Facade, use cases, HTTP |

## Canonical Signal Form page

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { CustomersFacade } from '../../modules/customers/infrastructure/state/customers.facade';

@Component({
  selector: 'app-create-customer-page',
  imports: [FormField],
  templateUrl: './create-customer.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCustomerPage {
  private readonly customers = inject(CustomersFacade);
  readonly model = signal({ name: '', email: '' });
  readonly customerForm = form(this.model, (path) => {
    required(path.name);
    required(path.email);
    email(path.email);
  });
  readonly status = this.customers.status;

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.customerForm, {
      action: async () => {
        await this.customers.create(this.model().name);
      },
    });
  }
}
```

```html
<form novalidate (submit)="onSubmit($event)">
  <label>
    <span i18n>Name</span>
    <input [formField]="customerForm.name" />
  </label>
  <label>
    <span i18n>Email</span>
    <input type="email" [formField]="customerForm.email" />
  </label>
  @if (customerForm.name().invalid()) {
    <p i18n>Enter a name.</p>
  }
  <button type="submit" [disabled]="status() === 'loading'" i18n>Create</button>
</form>
```

Import primitives from `packages/frontend/ui` when the page uses Button, Input or Alert. Keep `[formField]` on the native control or on the primitive only if that primitive already supports it. Do not invent a form primitive.

## Anti-example

```html
<input [(ngModel)]="name" />
```

```ts
private readonly createCustomer = inject(CreateCustomerCommand);
```
