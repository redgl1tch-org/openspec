# TypeScript and use cases

Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noImplicitOverride`. Reject explicit and implicit `any` in authored code. Narrow external `unknown` data. Prefer `readonly`, discriminated unions and explicit public return types. Justify assertions and non-null assertions.

## Shared application contract

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`). Colocated tests do not count toward this limit.
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`, e.g. `exec(input: CreateCustomerInput): Promise<Result<CreateCustomerOutput, BusinessError>>`. The `Result` type is this contract. Reuse an existing `packages/shared/arch` package or another Result package. Creating `packages/shared/arch` is an impact decision, not part of this signature. Do not create `packages/shared/result`.
- Inject dependencies by constructor into a plain TypeScript class. Orchestrate domain behavior via contracts and platform-independent primitives. No decorators, containers, concrete repositories, navigation, UI, reactive state, HTTP or ORM.

Apply SOLID, KISS and YAGNI. Deduplicate knowledge, not coincidental similarity. Prefer composition, focused pure transformations, early returns and typed parameter objects over flags or hidden side effects. Keep invariants in domain objects. Judge cohesion, not line counts.
