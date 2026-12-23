# Documentation section templates

Date: 2026-12-23
Status: approved
Schema: `nx-clean-architecture` revision `16` → `17`

## Goal

Teach `nx-clean-architecture` how to write each Zensical page type. `references/architecture/docs.md` keeps the project, layout, navigation, theme, tags and verification rules. Its Content section gains one Markdown template per page type, with required headings and one sentence of what belongs under each heading.

Do not rewrite NEXUS pages in this change. Do not add a second docs reference file. Do not add copy-paste template files for agents to drop into a workspace.

## Why

The current Content section describes Home, Workspace, Technical, Engineering and Product in one line each. Agents then write thin or mixed pages: Workspace talks about apps, Engineering lists commands only, Technical becomes a wall of implementation notes, and Product quotes UI labels instead of explaining observable behavior.

## Decisions

| Topic | Decision |
| --- | --- |
| Location | Templates live in `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`. `schemas/nx-clean-architecture` is a symlink to that folder and stays aligned. |
| Page types | Home, Workspace, app Technical, app Engineering, app Product, microservice Technical, microservice Engineering, microservice Product. |
| Shape | Each template has required headings and one sentence of what belongs under each heading. |
| Depth | Each heading is filled with facts from the workspace. A heading that only lists names or commands fails. |
| Links | Link OpenAPI, Storybook and package READMEs. Do not copy those artifacts into the page. |
| Language | Every page stays English. Product pages name roles and outcomes. They do not paste UI source strings as the documentation language. |
| Libraries | Libraries still have no Product section. |
| Out of scope | Rewriting `/Users/rjlopez/nexus/docs` pages. Changing Zensical project layout, nav format, theme, tags or isolation. |
| Commit | Do not commit unless the user asks. |

## Shared writing rules

Add these rules above the templates:

- Write every page in English.
- Use facts from the workspace under change. Do not copy example project names as if they were discovered.
- Fill every heading in the matching template. Explain the topic. Do not leave a heading with only a command, a path or a name.
- Link the generated OpenAPI document, Storybook and package READMEs. Do not paste those artifacts.
- Keep `nav` aligned with the pages that exist.

## Templates

### Home — `docs/content/index.md`

```markdown
# <workspace name>

<One paragraph: what the product is and who uses it.>

## Documentation

- [Workspace](workspace/index.md): monorepo setup, shared packages and design system.
- [<app-name>](apps/<app-name>/product/index.md): <one line on that app>.
- [<service-name>](microservices/<service-name>/product/index.md): <one line on that service>.
```

Home points to Workspace and to each app and microservice Product page.

### Workspace — `docs/content/workspace/index.md`

```markdown
# Workspace

<One paragraph: toolchain and what this monorepo contains.>

## Setup

<Install, run targets and required local tools.>

## Contribution

<How a person changes this repository.>

## Shared libraries

<Each `packages/shared/*` with purpose and public contract. Link the package README.>

## Frontend libraries

<`packages/frontend/*`, the design system and `ui`. Link Storybook for `ui`.>

## Backend libraries

<Each `packages/backend/*`, or state that none exist.>
```

Workspace may name apps and microservices as consumers and link to their sections. Workspace does not document product behavior.

### App Technical — `docs/content/apps/<app-name>/technical/index.md`

```markdown
# <app-name> technical

## Architecture

<Pages, modules, facades and the libraries this app consumes.>

## Consumed APIs

<HTTP services and generated clients. Link the client README and the microservice Technical page. Do not paste the OpenAPI document.>

## Runtime

<Proxy, session or cookies, localization, and how the SPA is served.>
```

### Microservice Technical — `docs/content/microservices/<service-name>/technical/index.md`

```markdown
# <service-name> technical

## Architecture

<Modules, public contracts and the persistence boundary.>

## HTTP and OpenAPI

<Runtime routes and where the compiled document is written. Link `/docs` only as non-production Swagger UI. Do not paste the OpenAPI document.>

## Events

<Published and consumed events, or state that the service has none.>

## Persistence

<Database, ORM wiring and owned tables.>
```

### App Engineering — `docs/content/apps/<app-name>/engineering/index.md`

```markdown
# <app-name> engineering

## Setup

<How to serve the app, required environment and ports.>

## Tests

<Unit and e2e commands, and what each suite starts.>

## Contribution

<Typecheck, lint, and where UI work belongs.>
```

### Microservice Engineering — `docs/content/microservices/<service-name>/engineering/index.md`

```markdown
# <service-name> engineering

## Setup

<How to serve the service, `DATABASE_URL` and required local services.>

## Tests

<Unit and integration checks against PostgreSQL.>

## Contracts

<Generate OpenAPI and the Angular client. Do not edit generated sources.>

## Contribution

<Lint, build and module boundaries.>
```

### App Product — `docs/content/apps/<app-name>/product/index.md`

```markdown
# <app-name> product

## Sign-in and tenancy

<How a person enters the app and which tenant is active.>

## Main flows

<Each observable user flow in English. Name roles and outcomes. Do not paste UI source strings as the documentation language.>

## Failures

<Rejected actions a person can observe.>
```

### Microservice Product — `docs/content/microservices/<service-name>/product/index.md`

```markdown
# <service-name> product

## Observable behavior

<What a client can do through the public API.>

## Auth and tenancy

<How a caller authenticates and which tenant the service uses.>

## Failures

<Rejected requests and what stays unchanged.>
```

## When to apply a template

When a change creates or updates a Zensical page, that page follows the matching template. First creation still requires `index.md` and `workspace/`. Add app or microservice sections when that project already exists or is created in the same change.

## Verification

Keep the current docs build and sidebar checks. Add: for each created or updated page, confirm the template headings exist and that no required heading is empty.

A missing heading, an empty heading, or a heading filled only with a command, path or name is `FAILED`. A successful `zensical build` alone still does not pass.

Update `references/testing/quality-gates.md` and `templates/verification.md` so the docs check names these heading rules.

## Tests and revision

- Set `schema.yaml` `version` to `17`.
- Assert in `tests/guidance.test.mjs` that `docs.md` contains the eight template titles or distinctive headings, the shared rules for complete headings and links, and the empty-heading failure.
- Update `CHANGELOG.md` for schema revision `17`.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.

## Files

Modify:

- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/templates/verification.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `tests/guidance.test.mjs`
- `CHANGELOG.md`

Do not modify NEXUS, `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
