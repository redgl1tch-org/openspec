# TypeScript and use cases

Read when creating or changing TypeScript use cases, compiler settings, or Angular/Nx typecheck targets.

## Use-case contract

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`). Colocated tests do not count toward this limit.
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`, e.g. `exec(input: CreateCustomerInput): Promise<Result<CreateCustomerOutput, BusinessError>>`. Reuse an existing `packages/shared/arch` package or another Result package. Creating `packages/shared/arch` is an impact decision. Do not create `packages/shared/result`.
- Inject dependencies by constructor into a plain TypeScript class. Orchestrate domain behavior via contracts and platform-independent primitives. No decorators, containers, concrete repositories, navigation, UI, reactive state, HTTP or ORM.

## Compiler

Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noImplicitOverride`. Reject explicit and implicit `any` in authored code. Narrow external `unknown` data. Prefer `readonly`, discriminated unions and explicit public return types. Justify assertions and non-null assertions.

## Style

Apply SOLID, KISS and YAGNI. Deduplicate knowledge, not coincidental similarity. Prefer composition, focused pure transformations, early returns and typed parameter objects over flags or hidden side effects. Keep invariants in domain objects. Judge cohesion, not line counts.

## Nx and tsconfig correctives

- Angular application libraries under `packages/frontend/` are usually not TypeScript project-reference composite packages. Do not treat `@nx/js:typescript-sync` adding `references` to those libs as a finished typecheck setup.
- For Angular apps that import path-mapped workspace packages, override the Nx `typecheck` target to plain `tsc -p <tsconfig.typecheck.json> --noEmit`. Keep that tsconfig free of non-composite `references`, set `rootDir` wide enough for path-mapped sources (often the workspace root relative to the app), and avoid `declarationMap` without `declaration`.
- When emitting declarations for libraries or generated clients under TypeScript 6+, set explicit `rootDir` and `sourceMap`. Align Angular client tsconfigs with DOM libs and declaration emit used by `packages/frontend/ui`.
- Do not use `noEmit: true` in Storybook's Angular `tsconfig` as the fix for emitted story duplicates; that empties the webpack module. Point `outDir` outside `src` instead. Follow [design-system.md](../architecture/design-system.md).
