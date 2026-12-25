# Persistence

Read when this change creates or extends an ORM entity, MikroORM repository or persistence mapper.

## Rules

- Keep module entities, repositories and mappers under `modules/<module>/infrastructure/persistence/`.
- Keep MikroORM metadata, relations, indexes and constraints on separate persistence entities.
- Import MikroORM 7 entity decorators from `@mikro-orm/decorators/legacy` unless the service has already migrated to the new decorator model.
- Fulfill repository contracts through explicit `toDomain` and `toPersistence` mappers.
- Never expose ORM types inward.
- Translate recognized constraint failures to module errors. Unknown outages stay technical failures.
- Create ORM entities, mappers and MikroORM repositories with nest-orm-entity, nest-mapper and nest-mikro-orm-repository.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| MikroORM, mapper, domain contracts | Controllers, HTTP DTOs leaking inward |

## Canonical mapper and adapter

```ts
import { Customer } from '../../domain/customer';
import { CustomerOrmEntity } from './customer.orm-entity';

export function toDomain(entity: CustomerOrmEntity): Customer {
  const customer = Customer.create(entity.id, entity.name);
  if (!customer.ok) {
    throw new Error('Persisted customer violated a domain invariant');
  }
  return customer.value;
}

export function toPersistence(customer: Customer): CustomerOrmEntity {
  const entity = new CustomerOrmEntity();
  entity.id = customer.id;
  entity.name = customer.name;
  return entity;
}
```

```ts
import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '<existing-result-package>';
import { Customer } from '../../domain/customer';
import { CustomerRepository } from '../../domain/customer.repository';
import type { CustomersError } from '../../domain/customers.errors';
import { CustomerOrmEntity } from './customer.orm-entity';
import { toDomain, toPersistence } from './customer.mapper';

export class CustomerMikroOrmRepository extends CustomerRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Result<Customer, CustomersError>> {
    const entity = await this.em.findOne(CustomerOrmEntity, { id });
    if (!entity) {
      return { ok: false, error: { code: 'CUSTOMER_NOT_FOUND' } };
    }
    return { ok: true, value: toDomain(entity) };
  }

  async save(customer: Customer): Promise<Result<Customer, CustomersError>> {
    const entity = toPersistence(customer);
    await this.em.persistAndFlush(entity);
    return { ok: true, value: customer };
  }
}
```

Inject the request-scoped `EntityManager` already provided by MikroORM. Do not create a second ORM context in the repository.

## Anti-example

```ts
async findById(id: string): Promise<CustomerOrmEntity | null> {
  return this.em.findOne(CustomerOrmEntity, { id });
}
```
