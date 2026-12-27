# Nest module

Read when this change creates or extends `<module>.module.ts`.

## Rules

- Register controllers and persistence entities with `@Module`.
- Bind repository implementations to domain contracts.
- Build plain use cases with `useFactory` and `inject`.
- Export only public providers consistent with `index.ts`.
- Do not export MikroORM repositories or ORM entities.
- `<module>.module.ts` is created by `nest-module` and updated when a command, query, controller, ORM entity or MikroORM repository is generated.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Controllers, adapters, use-case factories | Another module's repositories or persistence |

## Canonical module

```ts
import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { CustomerRepository } from './domain/customer.repository';
import { CreateCustomerCommand } from './application/create-customer/create-customer.cmd';
import { CreateCustomerController } from './infrastructure/http/create-customer/create-customer.controller';
import { CustomerOrmEntity } from './infrastructure/persistence/customer.orm-entity';
import { CustomerMikroOrmRepository } from './infrastructure/persistence/customer.mikro-orm-repository';

@Module({
  imports: [MikroOrmModule.forFeature([CustomerOrmEntity])],
  controllers: [CreateCustomerController],
  providers: [
    { provide: CustomerRepository, useClass: CustomerMikroOrmRepository },
    {
      provide: CreateCustomerCommand,
      useFactory: (customers: CustomerRepository) => new CreateCustomerCommand(customers),
      inject: [CustomerRepository],
    },
  ],
})
export class CustomersModule {}
```

Plain use cases are not `@Injectable()`. Provide the class token or an injection token already used by the workspace.

## Anti-example

```ts
@Module({
  controllers: [CreateCustomerController],
  providers: [CreateCustomerCommand, CustomerMikroOrmRepository],
  exports: [CustomerMikroOrmRepository],
})
export class CustomersModule {}
```
