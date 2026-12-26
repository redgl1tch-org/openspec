# HTTP

Read when this change creates or extends a controller, DTO or OpenAPI operation metadata.

## Rules

- Each HTTP operation has exactly two implementation files: `<use-case>.controller.ts` and `<use-case>.dto.ts`.
- One controller exposes one endpoint and invokes one use case.
- Convert inputs and map results. No business logic or repository access.
- Keep request and response DTOs, `class-validator`, optional `class-transformer` transformations and request or response OpenAPI metadata in the DTO file.
- Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case folder name under `modules/<module>/`. Each controller declares exactly one module tag.
- Never export DTO classes to the frontend.
- Map business failures from a failed `Result` to documented HTTP responses. Keep HTTP codes out of use cases. Use a global exception filter for unexpected technical failures and return a consistent response without internal details.
- Create controllers and DTOs with nest-controller. nest-errors writes map<Module>Failure.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| One use case, class-validator, OpenAPI metadata | Repositories, `EntityManager`, domain invariants |

## Canonical controller and DTO

```ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateCustomerCommand } from '../../../application/create-customer/create-customer.cmd';
import { CreateCustomerRequestDto, CreateCustomerResponseDto } from './create-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CreateCustomerController {
  constructor(private readonly createCustomer: CreateCustomerCommand) {}

  @Post()
  async handle(@Body() body: CreateCustomerRequestDto): Promise<CreateCustomerResponseDto> {
    const result = await this.createCustomer.exec({ name: body.name });
    if (!result.ok) {
      throw mapCustomersFailure(result.error);
    }
    return { id: result.value.id };
  }
}
```

```ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCustomerRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  name!: string;
}

export class CreateCustomerResponseDto {
  @ApiProperty()
  id!: string;
}
```

Keep `mapCustomersFailure` in HTTP infrastructure. Use the actual module folder name in `@ApiTags`.

## Anti-example

```ts
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomerMikroOrmRepository) {}

  @Post()
  create() {}

  @Get(':id')
  get() {}
}
```
