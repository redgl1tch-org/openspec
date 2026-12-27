# Domain

Read when this change creates or extends a backend domain entity, value object, repository contract or module error.

## Rules

- Keep `domain/` flat and framework-free.
- Entity classes enforce invariants. Use value objects for concepts with their own rules.
- Define abstract repository classes with abstract methods and typed business errors.
- Follow the installed schema `references/conventions/typescript.md` and `references/conventions/naming.md`.
- Repository methods return `Promise<Result<…>>`.
- Do not put MikroORM, NestJS or HTTP types in `domain/`.
- Create entities, value objects, repository contracts and module errors with nest-entity, nest-value-object, nest-repository and nest-errors.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| TypeScript, `Result` | NestJS, MikroORM, HTTP, DTOs, event brokers |

## Canonical entity and repository

```ts
import type { Result } from '<existing-result-package>';
import type { CustomersError } from './customers.errors';

export class Customer {
  private constructor(
    readonly id: string,
    readonly name: string,
  ) {}

  static create(id: string, name: string): Result<Customer, CustomersError> {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: { code: 'CUSTOMER_NAME_REQUIRED' } };
    }
    return { ok: true, value: new Customer(id, trimmed) };
  }
}

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Result<Customer, CustomersError>>;
  abstract save(customer: Customer): Promise<Result<Customer, CustomersError>>;
}
```

Use the workspace `Result` shape. Do not invent a second discriminator if the existing package uses another one.

## Anti-example

```ts
import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class Customer {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
```
