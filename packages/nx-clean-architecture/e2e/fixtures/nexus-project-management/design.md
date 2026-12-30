# Design

## Context

The installer-created Nx 24.2 workspace contains only
`@nx-clean-architecture/schema`; it has no application, service, Result library,
design-system, UI library, API client, specs, or `docs/`. The
`@nx-clean-architecture/plugin` is installed from the package release. Angular,
NestJS, and MikroORM runtime packages are not present until their project
generators run, so the generated baselines must be checked before feature work.

Use the `art-director`, `design-system`, `frontend-design`,
`frontend-engineer`, `backend-engineer`, and `workspace-engineer` skills.
Selected shared references:

- `openspec/schemas/nx-clean-architecture/references/conventions/typescript.md`
- `openspec/schemas/nx-clean-architecture/references/conventions/naming.md`
- `openspec/schemas/nx-clean-architecture/references/conventions/error-handling.md`
- `openspec/schemas/nx-clean-architecture/references/testing/tdd.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/references/parallelization.md`
- `openspec/schemas/nx-clean-architecture/references/conventions/git.md`
- `.agents/skills/workspace-engineer/references/monorepo.md`
- `.agents/skills/workspace-engineer/references/packages.md`
- `.agents/skills/workspace-engineer/references/documentation/docs.md`
- `.agents/skills/art-director/references/design-system.md`
- `.agents/skills/art-director/references/testing.md`
- `.agents/skills/frontend-engineer/references/architecture.md`
- `.agents/skills/backend-engineer/references/architecture.md`
- `.agents/skills/design-system/references/token-architecture.md`
- `.agents/skills/design-system/references/component-specs.md`
- `.agents/skills/design-system/references/states-and-variants.md`

The proposal's approved boundaries are email/password authentication, the
Admin/Manager/Member/Viewer roles, in-app plus email notifications, task effort
estimates and weekly capacity, project/task/team management, dashboard,
calendar, risk, and audit history. Global search, interactive tables, and
activity charts are not added to this approved scope.

## Architecture

Create one independently deployable NestJS service at
`microservices/nexus`, one Angular application at `apps/nexus`, one generated
client at `packages/frontend/api-clients/nexus`, shared Result primitives at
`packages/shared/arch`, the shared frontend design-system and primitive UI
libraries, and the workspace Zensical project at `docs/`.

Use project tags `platform:backend`, `type:microservice`, `scope:nexus` for the
service; `platform:frontend`, `type:app`, `scope:nexus` for the app; and the
matching platform, library type, and `scope:shared` for shared libraries.
`docs` uses `platform:docs`, `type:docs`, and `scope:shared`. No project imports
an app, service, or docs project. The app consumes the generated client only
through infrastructure adapters and imports UI primitives from
`packages/frontend/ui`. The service and app share only framework-free Result
contracts from `packages/shared/arch`.

Use the schema's Nx generators for all project and feature scaffolding. Create
the design-system before the primitive UI library, and both before application
UI. Create the NestJS contract before generating the Angular client; regenerate
the client from OpenAPI rather than editing generated code.

Organize the service into `auth`, `teams`, `projects`, `tasks`, `overview`,
`calendar`, `notifications`, and `audit` modules. Keep domain invariants and
typed use-case Results inside the service; map business failures to HTTP at the
controller boundary. Use PostgreSQL/MikroORM migrations, transactional writes,
and an outbox for notifications. Store attachment metadata in PostgreSQL and
put file bytes behind a configurable storage adapter. No message broker is
present or required for this first version.

Organize the app into matching feature modules with
`provide-<module>.ts`, module facades, HTTP adapters, and pages under
`apps/nexus/src/app/pages/`. Keep client calls inside HTTP infrastructure,
user-facing strings localizable, and forms on Angular Signal Forms.

## Affected Components

- `packages/nx-clean-architecture/schema`: verification-only; no schema
  changes.
- `packages/frontend/design-system`: new token source, component specifications,
  and CSS variables.
- `packages/frontend/ui`: new accessible primitive catalog and Storybook states.
- `packages/shared/arch`: new framework-free Result contract used by both
  runtime platforms.
- `microservices/nexus`: new auth, team, project, task, overview, calendar,
  notification, and audit behavior; migrations and generated OpenAPI.
- `packages/frontend/api-clients/nexus`: new generated client; generated files
  are not hand-edited.
- `apps/nexus`: new responsive project, task, team, dashboard, calendar,
  notification, and audit experience.
- `docs`: new Zensical workspace pages for the workspace, app, and service.

## Domain Model

The service owns Users, Sessions, Teams, Memberships, Invitations, Projects,
Tasks, Dependencies, Comments, AttachmentMetadata, WeeklyCapacity,
Notifications, OutboxMessages, and AuditEntries. A team membership owns the
member's role; project/task records are scoped to a team. Task estimates are
non-negative hours, and dependencies must not form cycles. Project progress is
derived from its tasks. Overload is derived from incomplete assigned estimates
versus weekly capacity. Project risk includes overdue work, blocked
dependencies, and remaining estimates exceeding available team capacity before
the planned end date.

## Use Cases

- Register an invited user, authenticate with email/password, end a session,
  invite team members, and manage roles.
- Create, update, archive, and delete projects; manage objectives, schedule,
  budgets, and ownership.
- Create and update tasks/subtasks, assign owners, set priority, dates and
  estimates, manage dependencies, add comments/attachments, and complete work.
- Read dashboard, workload, risk, and calendar views with project and
  responsible-member filters.
- Queue in-app/email assignment, project-change, and deadline notifications.
- Read actor-attributed project activity and audit history.

## Data Flow

1. The Angular page invokes its module facade; the facade delegates to a typed
   command/query and its HTTP repository.
2. The adapter calls the generated client with session credentials and maps
   contract DTOs to frontend models.
3. Nest controllers validate DTOs and authorize the active team membership
   before invoking a use case.
4. The use case applies domain invariants and persists the mutation, audit
   entry, and notification outbox records in one transaction.
5. A scheduled worker delivers pending emails through a configured adapter;
   in-app notifications are queried through the API. Failed delivery remains
   retryable without repeating the committed business mutation.

## API Design

Expose versioned-by-compatibility REST resources for sessions/auth, teams and
memberships, invitations, projects, tasks, calendar/overview, notifications,
and audit activity. Tag each controller with its module folder name. Generate
OpenAPI using `@nestjs/swagger`, serve `/docs` and `/docs-json` outside
production, and generate the Angular client with `ng-openapi`. The Angular app
is the only planned consumer.

## Persistence Design

Use PostgreSQL and MikroORM 7 with runtime environment configuration, migrations,
and per-request persistence context. Enforce team-scoped uniqueness and
foreign-key constraints in the database. Keep task mutation, derived progress
inputs, audit entry, and outbox insertion atomic. Never persist plaintext
passwords or provider credentials. Keep attachment bytes behind a storage
adapter; database rows contain ownership, media type, size, and storage key.

## Design System

The product is an operations workspace for teams coordinating delivery. Make
the memorable element the project board's clear status lanes and dependency
signals; keep surrounding navigation and tables quiet rather than applying the
same card treatment to every datum.

Use a cool mineral palette: ink navy `#17243A`, harbor blue `#316E8F`, pale
mist `#F2F6F7`, paper `#FFFFFF`, muted slate `#667784`, and restrained signal
coral `#B84F3E`. Map these primitives to semantic surface, text, action,
border, and warning/error tokens; derive component tokens from semantics.
Validate contrast for text and state indicators. Use IBM Plex Sans for the
interface and IBM Plex Mono only for compact numeric values such as estimates
and dates. Use a four-pixel spacing base and a compact, left-aligned workspace
layout.

Create `packages/frontend/ui` with Button, Link, Card, Input, Textarea, Select,
Checkbox, Radio, and Alert. Keep product screens out of the library. Every
primitive is standalone and OnPush, uses tokens, documents state variants in
Storybook, and has interaction and keyboard tests targeting WCAG 2.2 AA.
Applications consume these primitives rather than copying tokens or controls.

## Documentation

Create `docs/`; it does not exist in the baseline. Add Workspace, NEXUS app, and
NEXUS service technical/engineering/product pages using the matching skill
templates. Keep Zensical and Python tooling inside `docs/`, set `docs_dir` to
`content`, and provide navigation entries for the workspace, app, and service.
Keep package READMEs for the shared libraries and UI.

## State Management

Use one facade per Angular module to own loading, success, and failure state.
Pages compose feature views and register each `provide-<module>.ts` once per
injector tree. Do not duplicate generated-client state or derive authorization
from hidden UI controls; the backend remains authoritative.

## Error Handling

Use typed `Result` values for expected business failures such as invalid role,
missing record, invalid dependency, or conflicting dates. Controllers map those
to stable HTTP responses. Preserve unexpected exception causes, do not log
credentials or attachment contents, and verify persisted state after failed
transactions. Email/storage adapter failures remain observable and retryable.

## Decisions

- ADR-001: Use one NestJS service and one Angular app for the approved product
  scope. This keeps initial deployment and transactional task workflows
  cohesive; separate services would add distributed failure modes without an
  existing consumer or operational need.
- ADR-002: Use PostgreSQL transactional outbox records rather than introducing a
  broker. This keeps core mutation/audit/notification intent atomic while
  allowing email retries.
- ADR-003: Use cookie-backed sessions with email/password because the product
  owner selected that authentication mode. Keep session secrets and email
  credentials in runtime configuration.
- ADR-004: Derive project progress and workload from task state and estimates
  rather than storing independently mutable totals, preventing drift.
- ADR-005: Use three-layer design tokens and a table/board-first composition
  based on project operations; reject a uniform dashboard-card layout.

## Risks and Trade-offs

- The fresh Nx workspace has no installed Angular, NestJS, or MikroORM runtime
  packages. Scaffold with the plugin, then confirm Angular 22, NestJS 12, and
  MikroORM 7 before feature work; stop and report any incompatible baseline.
- The frontend and backend skills require the installed
  `node_modules/@nx-clean-architecture/plugin/package.json` before feature
  generation. Confirm that package remains installed after workspace setup;
  never bypass the plugin-only generator rule.
- File storage and email providers are deployment-specific; keep adapters
  replaceable and test failure/retry behavior without source-controlled
  credentials.
- Capacity and risk calculations depend on estimates and configured weekly
  availability. Make missing estimates/capacity explicit instead of silently
  treating them as zero.
- Workspace skills and docs generators must be available; missing `uv`,
  required templates, or generator targets are blockers, not passing checks.

## Migration Strategy

This is a fresh workspace with no NEXUS data or API consumers. Scaffold shared
tokens and libraries, service, and app; establish database migrations and
OpenAPI; generate the client; then implement and integrate feature modules.
Verify a clean database migration path before release. No legacy data migration
or compatibility window is required.
