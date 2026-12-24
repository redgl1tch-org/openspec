# Application

Read when this change creates or extends a frontend command or query.

## Rules

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`).
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`.
- Inject repository contracts by constructor into a plain TypeScript class.
- Return `Promise<Result<…>>`. No decorators, containers, concrete repositories, navigation, UI, reactive state or HTTP.
- Create commands with `angular-command` and queries with `angular-query`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Domain contracts, `Result` | Angular, RxJS, HTTP, UI, facade, generated clients |

## Canonical command

```ts
import type { Result } from '<existing-result-package>';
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
    const created = await this.customers.create({
      id: crypto.randomUUID(),
      name: input.name,
    });
    if (!created.ok) {
      return created;
    }
    return { ok: true, value: { id: created.value.id } };
  }
}
```

Use the workspace `Result` shape. Do not invent a second `ok` contract if the existing package uses another discriminator.

## Anti-example

```ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class CreateCustomerCommand {
  constructor(private readonly http: HttpClient) {}
}
```
