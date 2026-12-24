# Application

Read when this change creates or extends a backend command or query.

## Rules

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`).
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`.
- Inject repository contracts by constructor into a plain TypeScript class.
- Return `Promise<Result<…>>`. No NestJS decorators, containers, concrete repositories, HTTP or ORM.
- The Nest module builds the use case with `useFactory` and `inject`.
- Create commands and queries with nest-command and nest-query.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Domain contracts, `Result` | NestJS HTTP, MikroORM, controllers, ORM entities |

## Canonical command

```ts
import type { Result } from '<existing-result-package>';
import { Customer } from '../domain/customer';
import { CustomerRepository } from '../domain/customer.repository';
import type { CustomersError } from '../domain/customers.errors';

export interface CreateCustomerInput {
  readonly name: string;
}

export interface CreateCustomerOutput {
  readonly id: string;
}

export class CreateCustomerCommand {
  constructor(private readonly customers: CustomerRepository) {}

  async exec(
    input: CreateCustomerInput,
  ): Promise<Result<CreateCustomerOutput, CustomersError>> {
    const customer = Customer.create(crypto.randomUUID(), input.name);
    if (!customer.ok) {
      return customer;
    }
    const saved = await this.customers.save(customer.value);
    if (!saved.ok) {
      return saved;
    }
    return { ok: true, value: { id: saved.value.id } };
  }
}
```

## Canonical query

```ts
import type { Result } from '<existing-result-package>';
import { CustomerRepository } from '../domain/customer.repository';
import type { CustomersError } from '../domain/customers.errors';

export interface GetCustomerByIdInput {
  readonly id: string;
}

export interface GetCustomerByIdOutput {
  readonly id: string;
  readonly name: string;
}

export class GetCustomerByIdQuery {
  constructor(private readonly customers: CustomerRepository) {}

  async exec(
    input: GetCustomerByIdInput,
  ): Promise<Result<GetCustomerByIdOutput, CustomersError>> {
    const customer = await this.customers.findById(input.id);
    if (!customer.ok) {
      return customer;
    }
    return {
      ok: true,
      value: { id: customer.value.id, name: customer.value.name },
    };
  }
}
```

## Anti-example

```ts
import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class CreateCustomerCommand {
  constructor(private readonly em: EntityManager) {}
}
```
