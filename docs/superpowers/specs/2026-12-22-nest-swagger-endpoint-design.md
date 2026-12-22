# NestJS Swagger runtime endpoint

Date: 2026-12-22
Status: approved
Schema: `nx-clean-architecture` revision `9` → `10`

## Goal

Teach `nx-clean-architecture` that every NestJS microservice serves Swagger UI and the OpenAPI JSON document while the service is running outside production. Keep compiled OpenAPI generation for Angular clients unchanged. Do not scaffold a NestJS service in this repository.

## Why

The schema already requires `@nestjs/swagger` metadata and compiled OpenAPI generation for `ng-openapi`. It never requires a live HTTP surface, so a running service can have a generated contract and still give a person no `/docs` UI.

## Decisions

| Topic | Decision |
| --- | --- |
| Surface | Swagger UI at `/docs` and OpenAPI JSON at `/docs-json`. |
| Environments | Mount both routes when `NODE_ENV` is not `production`, including when `NODE_ENV` is unset. |
| Production | Do not call `SwaggerModule.setup`. `GET /docs` and `GET /docs-json` return 404. |
| Mount point | `main.ts`, after the Nest app is created and before `listen`. Use `SwaggerModule.setup('docs', …)`. |
| Global prefix | If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`. |
| Contract | Serve the same OpenAPI document the service already generates for clients. Do not add `/docs` to business controllers or to the OpenAPI paths of the service. |
| Existing services | A change that touches a NestJS service mounts these routes when they are missing. Do not require a separate bootstrap change. |
| Rule owner | `references/architecture/microservices.md`. Other files point at that rule or add the matching bootstrap, checklist or test step. |
| Copies | Edit `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder and stays aligned. |
| Commit | Do not commit unless the user asks. |

## Runtime

Each NestJS service uses `@nestjs/swagger`.

When `NODE_ENV !== 'production'`:

- `GET /docs` serves Swagger UI.
- `GET /docs-json` returns the OpenAPI document.

When `NODE_ENV === 'production'`, those routes are not registered.

Compiled generation for `ng-openapi` stays in `references/architecture/packages.md`. Runtime Swagger does not replace that generation target.

## Schema surface

Keep architecture detail in `microservices.md`. Do not copy the runtime rule into `schema.yaml` instructions, the schema README, `examples/config.yaml`, `presets/nx-clean-architecture.yaml` or `tests/acceptance.md`.

Update:

- `references/architecture/microservices.md`: owner of the runtime rule.
- `references/change-types/bootstrap.md`: creating a NestJS service mounts Swagger in `main.ts`. Keep the existing OpenAPI generation sentence.
- `references/architecture/monorepo.md`: add a Nest post-generate checklist item that `/docs` is mounted outside production. Follow `microservices.md`.
- `references/testing/backend.md`: Supertest checks `/docs` and `/docs-json` outside production, and checks that production does not expose them.
- `references/architecture/docs.md`: a microservice technical page may link `/docs` for non-production use. That link does not replace the generated OpenAPI contract or the Zensical page.
- `schema.yaml`: bump `version` from `9` to `10`.
- `CHANGELOG.md`: record revision `10`.
- `tests/guidance.test.mjs`: require `/docs` in `microservices.md`, the bootstrap Swagger mount, the monorepo checklist item, and the backend HTTP checks.

Leave `references/architecture/packages.md` as the owner of OpenAPI and client generation. Leave the eight-artifact graph, approval gates, checker and archive wrapper unchanged.

## Verification

A new NestJS service, and a change that touches an existing NestJS service, is incomplete until the runtime routes match this spec.

Backend tests use Supertest against the Nest app:

| Condition | Expected |
| --- | --- |
| `NODE_ENV` is not `production` | `GET /docs` serves the UI. `GET /docs-json` returns the OpenAPI document. |
| `NODE_ENV=production` | `GET /docs` and `GET /docs-json` return 404. |

Guidance tests in this repository assert that the schema files name those routes and checks. Run `node --test` and `openspec schema validate nx-clean-architecture`.

## Out of scope

- Serving Swagger in production
- Authenticating or gating `/docs`
- Changing `ng-openapi` generation
- Serving Swagger from Zensical
- Scaffolding a NestJS service in this repository
- Updating `schema.yaml` instructions, the schema README, consumer `context`, or AC-003
- Changing `bin/check-change.mjs` or `bin/archive-change.mjs`
- Re-running AC-001 through AC-010
- Tagging, publishing or deploying

## Success

- A consumer NestJS service serves `/docs` and `/docs-json` outside production and hides them in production.
- Bootstrap, the Nest post-generate checklist and backend verification name those routes.
- OpenAPI generation for Angular clients is unchanged.
- `schemas/nx-clean-architecture` remains a symlink to `openspec/schemas/nx-clean-architecture/`.
- `node --test` and `openspec schema validate nx-clean-architecture` pass.

## Review checklist

- [ ] UI and JSON paths are `/docs` and `/docs-json`
- [ ] Production does not mount Swagger
- [ ] `microservices.md` owns the runtime rule
- [ ] Bootstrap, monorepo checklist and backend tests cover the endpoint
- [ ] Client OpenAPI generation stays in `packages.md`
- [ ] Schema revision becomes `10`
