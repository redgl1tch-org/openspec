# State

Read when this change creates or extends a module facade, Signals state or `provide-<module>.ts`.

## Rules

- One injectable facade per module.
- The facade calls use cases, never repositories.
- Writable signals stay private. Expose `asReadonly()` and `computed()`.
- Intent-based actions set loading, success, empty and error view state.
- `provide-<module>.ts` binds the repository contract, builds plain use cases with `useFactory` and `deps`, and scopes the facade to the module. Do not create an Angular `NgModule`.
- Register each `provide-<module>.ts` once per injector tree.
- Do not introduce NgRx, NGXS, Akita, Elf or another store. Reuse a store only when that module already uses it. Do not add the store to a module that does not already use it.
- Create the facade with `angular-facade`. `provide-<module>.ts` is created by `angular-module` and updated when HTTP repositories, use cases or the facade appear.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Use cases | Repositories, generated clients, `httpResource` |

## Canonical facade

```ts
import { computed, inject, Injectable, signal } from '@angular/core';
import type { Customer } from '../../domain/customer.model';
import { CreateCustomerCommand } from '../../application/create-customer/create-customer.cmd';
import { GetCustomerByIdQuery } from '../../application/get-customer-by-id/get-customer-by-id.qry';

@Injectable()
export class CustomersFacade {
  private readonly createCustomer = inject(CreateCustomerCommand);
  private readonly getCustomerById = inject(GetCustomerByIdQuery);
  private readonly customerState = signal<Customer | null>(null);
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');

  readonly customer = this.customerState.asReadonly();
  readonly status = this.statusState.asReadonly();
  readonly isEmpty = computed(() => this.statusState() === 'empty');

  async load(id: string): Promise<void> {
    this.statusState.set('loading');
    const result = await this.getCustomerById.exec({ id });
    if (!result.ok) {
      this.statusState.set('error');
      return;
    }
    this.customerState.set(result.value);
    this.statusState.set('success');
  }

  async create(name: string): Promise<void> {
    this.statusState.set('loading');
    const result = await this.createCustomer.exec({ name });
    this.statusState.set(result.ok ? 'success' : 'error');
  }
}
```

Match the workspace `Result` discriminator. Keep RxJS out of the facade.

## Canonical providers

```ts
import { makeEnvironmentProviders } from '@angular/core';
import { CustomerRepository } from './domain/customer.repository';
import { CreateCustomerCommand } from './application/create-customer/create-customer.cmd';
import { GetCustomerByIdQuery } from './application/get-customer-by-id/get-customer-by-id.qry';
import { CustomerHttpRepository } from './infrastructure/http/customer.http-repository';
import { CustomersFacade } from './infrastructure/state/customers.facade';

export function provideCustomers() {
  return makeEnvironmentProviders([
    { provide: CustomerRepository, useClass: CustomerHttpRepository },
    {
      provide: CreateCustomerCommand,
      useFactory: (customers: CustomerRepository) => new CreateCustomerCommand(customers),
      deps: [CustomerRepository],
    },
    {
      provide: GetCustomerByIdQuery,
      useFactory: (customers: CustomerRepository) => new GetCustomerByIdQuery(customers),
      deps: [CustomerRepository],
    },
    CustomersFacade,
  ]);
}
```

Plain use cases are not `@Injectable()`. Provide the class token or an injection token already used by the workspace. Do not register the same `provide-<module>.ts` from both `app.config.ts` and a lazy route when the shell and pages must share one facade instance.

## Anti-example

```ts
readonly customer = signal<Customer | null>(null);

constructor(private readonly repo: CustomerHttpRepository) {}
```
