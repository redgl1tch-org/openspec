# TypeScript conventions

Read for shared TypeScript compiler and code-quality rules. Use the frontend or backend skill for platform-specific use-case and typecheck guidance.

## Compiler

Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noImplicitOverride`. Reject explicit and implicit `any` in authored code. Narrow external `unknown` data. Prefer `readonly`, discriminated unions and explicit public return types. Justify assertions and non-null assertions.

## Style

Apply SOLID, KISS and YAGNI. Deduplicate knowledge, not coincidental similarity. Prefer composition, focused pure transformations, early returns and typed parameter objects over flags or hidden side effects. Keep invariants in domain objects. Judge cohesion, not line counts.
