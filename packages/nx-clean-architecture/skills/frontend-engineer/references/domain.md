# Domain

Read when this change creates or extends a frontend domain model, repository contract or module error.

## Rules

- Keep `domain/` flat.
- Define immutable interfaces and types, an abstract repository class with abstract methods, and typed errors.
- Follow the installed schema `references/conventions/typescript.md` and `references/conventions/naming.md`.
- Repository methods return `Promise<Result<…>>`.
- Create the model, repository contract and module errors with `angular-model`, `angular-repository` and `angular-errors`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| TypeScript, `Result` | Angular, RxJS, HTTP, DTOs, forms, generated clients |

## Canonical repository

```ts
import type { Result } from '<existing-result-package>';
import type { Customer } from './customer.model';
import type { CustomersError } from './customers.errors';

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Result<Customer, CustomersError>>;
  abstract create(customer: Customer): Promise<Result<Customer, CustomersError>>;
}
```

## Anti-example

```ts
import { Observable } from 'rxjs';
import type { CustomerDto } from '../../infrastructure/http/customer.dto';

export abstract class CustomerRepository {
  abstract findById(id: string): Observable<CustomerDto>;
}
```
