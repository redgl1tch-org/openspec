# Names and documentation

Read when writing TypeScript identifiers, comments, or Zensical pages.

## Language

Use English identifiers, comments, technical errors and documentation. Internationalize user-facing text with `@angular/localize`. Never mix languages in one identifier.

Zensical pages under `docs/content/` are English documentation.

## Paths and files

- Use kebab-case paths and platform-specific semantic suffixes. Name actions with a business verb and object.
- `create-customer.cmd.ts`: `CreateCustomerCommand`, `CreateCustomerInput`, `CreateCustomerOutput`.
- `get-customer-by-id.qry.ts`: `GetCustomerByIdQuery`, `GetCustomerByIdInput`, `GetCustomerByIdOutput`.

## Symbols

- Use PascalCase for types, interfaces and classes, camelCase for variables, properties and functions, UPPER_SNAKE_CASE for immutable global constants.
- Use plural collections and `is`, `has`, `can` or `should` for booleans. Avoid `I` prefixes, ambiguous abbreviations and generic manager or helper names.

## Comments

Document public contracts, unusual constraints, limitations and justified exceptions. Explain decisions, not syntax. Remove commented-out code and untracked work notes.
