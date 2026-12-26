# Infrastructure

Read when this change creates or extends an HTTP repository, mapper or generated-client adapter.

## Rules

- Only this layer imports generated clients. Never edit generated code.
- Map DTOs explicitly in both directions.
- Translate recognized HTTP failures to module errors and preserve the original cause. Unknown outages stay technical failures; do not present them as business rejections.
- Public adapter methods return `Promise` and hide Observables, `httpResource` and DTOs.
- Reads may call the generated client and convert with `firstValueFrom`. `httpResource` is optional for reads only, and only when the adapter still uses the generated client's `basePath`, credentials and interceptors. Resource types stay inside the adapter. If wrapping the generated client is impractical, use `firstValueFrom`.
- Commands use the generated client. Do not use `httpResource` for `POST`, `PUT`, `PATCH` or `DELETE`.
- Pages, facades and use cases never call `httpResource`, `HttpClient` or a generated client.
- Create the mapper with `angular-mapper` and the HTTP adapter with `angular-http-repository`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Generated client, mapper, Angular HTTP, optional `httpResource` | Pages, facade state, domain DTOs leaking inward |

## Canonical mapper and adapter

```ts
import type { Customer } from '../../domain/customer.model';

export function toDomain(dto: { id: string; name: string }): Customer {
  return { id: dto.id, name: dto.name };
}

export function toDto(customer: Customer): { id: string; name: string } {
  return { id: customer.id, name: customer.name };
}
```

```ts
import { inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Result } from '<existing-result-package>';
import { CustomersApi } from '<generated-client-package>';
import { CustomerRepository } from '../../domain/customer.repository';
import type { Customer } from '../../domain/customer.model';
import type { CustomersError } from '../../domain/customers.errors';
import { toDomain, toDto } from './customer.mapper';

export class CustomerHttpRepository extends CustomerRepository {
  private readonly api = inject(CustomersApi);

  async findById(id: string): Promise<Result<Customer, CustomersError>> {
    try {
      const dto = await firstValueFrom(this.api.getCustomer(id));
      return { ok: true, value: toDomain(dto) };
    } catch (cause) {
      return translateCustomerFailure(cause);
    }
  }

  async create(customer: Customer): Promise<Result<Customer, CustomersError>> {
    try {
      const dto = await firstValueFrom(this.api.createCustomer(toDto(customer)));
      return { ok: true, value: toDomain(dto) };
    } catch (cause) {
      return translateCustomerFailure(cause);
    }
  }
}
```

Use the generated client's actual method names. Keep `translateCustomerFailure` in the adapter. Preserve the original cause. Do not map HTTP status codes in the page.

## Anti-example

```ts
// page or facade
private readonly api = inject(CustomersApi);
readonly customer = httpResource(() => `/api/customers/${this.id()}`);
```
