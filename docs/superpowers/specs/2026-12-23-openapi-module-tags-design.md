# OpenAPI module tags

Date: 2026-12-23
Status: approved
Schema: `nx-clean-architecture` revision `18` → `19`

## Goal

Teach `nx-clean-architecture` that the generated OpenAPI document groups HTTP operations by Nest module. Each business operation carries one tag equal to the kebab-case folder under `modules/`, such as `auth` or `organizations`. Swagger UI at `/docs` uses those same tags. Leave `ng-openapi` client generation unchanged. Do not scaffold a NestJS service in this repository.

## Why

The schema already generates OpenAPI from NestJS with `@nestjs/swagger` and serves that document outside production. It never requires operation tags, so Swagger UI lists every endpoint in one undifferentiated group even when the service already splits code into `modules/auth/` and `modules/organizations/`.

## Decisions

| Topic | Decision |
| --- | --- |
| Grouping key | One OpenAPI tag per HTTP operation. The tag is the kebab-case name of the module folder that owns the controller. |
| Tag value | Exact folder name: `auth`, `organizations`. Keep the identifier in English kebab-case, matching `modules/<module>/`. |
| Decorator | Put `@ApiTags('<module>')` on the Nest controller class. Request and response OpenAPI metadata stays in the DTO file. |
| Cardinality | One controller exposes one endpoint and declares exactly one module tag. |
| Documents | Compiled OpenAPI generation and runtime `/docs-json` use the same tags, because they serve the same document. |
| Swagger UI | `/docs` groups by those tags. Do not add `/docs` or `/docs-json` as tagged business operations. |
| Angular clients | Do not change `ng-openapi` generation, client layout or generated sources because of module tags. |
| Existing services | A change that touches a NestJS service adds missing module tags when they are absent. |
| Rule owner | `references/architecture/microservices.md`. Other files point at that rule or add the matching bootstrap, checklist or test step. |
| Copies | Edit `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder and stays aligned. |
| Commit | Do not commit unless the user asks. |

## Contract

Each NestJS HTTP controller lives under `modules/<module>/infrastructure/http/<use-case>/`. The controller class declares `@ApiTags('<module>')` with the folder name.

The generated OpenAPI document then contains, for example:

- operations owned by `modules/auth/` with `"tags": ["auth"]`
- operations owned by `modules/organizations/` with `"tags": ["organizations"]`

Swagger UI groups those operations under the same labels. Runtime Swagger still serves the compiled contract. It does not invent a second grouping scheme.

`DocumentBuilder.addTag` may list the same module names for descriptions. Grouping succeeds from the controller `@ApiTags` values even when the builder omits those calls.

## Schema surface

Keep architecture detail in `microservices.md`. Do not copy the tag rule into `schema.yaml` instructions, the schema README, `examples/config.yaml`, `presets/nx-clean-architecture.yaml` or `tests/acceptance.md`.

Update:

- `references/architecture/microservices.md`: owner of the module-tag rule. Keep DTO request and response metadata in the DTO file. State that `@ApiTags` lives on the controller and uses the module folder name.
- `references/change-types/bootstrap.md`: creating a NestJS service tags OpenAPI operations by module. Keep compiled OpenAPI and non-production `/docs`.
- `references/architecture/monorepo.md`: extend the Nest post-generate checklist so generated OpenAPI operations carry the module folder tag. Follow `microservices.md`.
- `references/testing/backend.md`: assert that each business path in the OpenAPI document carries the tag of its module. Keep the existing `/docs` and `/docs-json` runtime checks.
- `schema.yaml`: bump `version` from `18` to `19`.
- `CHANGELOG.md`: record revision `19` and state that this tree uses schema revision `19`.
- `tests/guidance.test.mjs`: require `@ApiTags` and the module-folder tag rule in `microservices.md`, the bootstrap and monorepo pointers, the backend tag check, and `version: 19`.

Leave `references/architecture/packages.md` as the owner of compiled OpenAPI generation and `ng-openapi`. Leave Zensical pages linking the generated document rather than pasting it. Leave the eight-artifact graph, approval gates, checker and archive wrapper unchanged.

## Verification

A new NestJS service, and a change that touches an existing NestJS service, is incomplete until business operations in the generated OpenAPI document carry the owning module folder tag.

Backend tests inspect the OpenAPI document from the compiled generate target or from `GET /docs-json` outside production:

| Condition | Expected |
| --- | --- |
| Operation belongs to `modules/auth/` | The operation `tags` array is `["auth"]`. |
| Operation belongs to `modules/organizations/` | The operation `tags` array is `["organizations"]`. |
| `GET /docs` and `GET /docs-json` | These paths stay out of the service OpenAPI business operations. |

Guidance tests in this repository assert that the schema files name `@ApiTags` and the module-folder tag. Run `node --test` and `openspec schema validate nx-clean-architecture`.

## Out of scope

- Changing `ng-openapi` generation or Angular client grouping
- Human-readable tag titles distinct from the module folder
- Path-prefix grouping such as `/auth` or `/organizations`
- Post-processing the OpenAPI JSON after Nest generation
- Serving Swagger in production
- Scaffolding a NestJS service in this repository
- Updating `schema.yaml` instructions, the schema README, consumer `context`, or AC-003
- Changing `bin/check-change.mjs` or `bin/archive-change.mjs`
- Re-running AC-001 through AC-010
- Tagging, publishing or deploying

## Success

- A consumer NestJS service groups OpenAPI and Swagger UI operations by module folder tag.
- Bootstrap, the Nest post-generate checklist and backend verification name that tag rule.
- `ng-openapi` client generation stays in `packages.md` and does not change for this grouping.
- `schemas/nx-clean-architecture` remains a symlink to `openspec/schemas/nx-clean-architecture/`.
- `node --test` and `openspec schema validate nx-clean-architecture` pass.

## Review checklist

- [ ] Tag equals the module folder name
- [ ] `@ApiTags` lives on the controller
- [ ] DTO files keep request and response OpenAPI metadata
- [ ] Compiled document and `/docs-json` share the same tags
- [ ] `ng-openapi` stays unchanged
- [ ] `microservices.md` owns the tag rule
- [ ] Bootstrap, monorepo checklist and backend tests cover the tags
- [ ] Schema revision becomes `19`
