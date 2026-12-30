# Verification

## Verification Plan

Selected references: `references/testing/tdd.md` and
`references/testing/quality-gates.md`; frontend verification also follows
`.agents/skills/frontend-engineer/references/architecture.md` and
`.agents/skills/art-director/references/testing.md`; backend verification
follows `.agents/skills/backend-engineer/references/architecture.md`;
workspace documentation follows
`.agents/skills/workspace-engineer/references/documentation/docs.md`.

All results start at PENDING. Resolve actual Nx project names and configured
targets after scaffolding with `pnpm nx show projects` and
`pnpm nx show project <name> --json`; do not infer missing targets. The
installer-only baseline has no product projects, so no product test, build,
integration, browser, or docs check has been executed.

### VER-001
- Requirement: NFR-001, NFR-004
- Acceptance: AC-007 — project scaffolding and stack baseline
- Scope: `packages/frontend/design-system`, `packages/frontend/ui`,
  `packages/shared/arch`, `microservices/nexus`, `apps/nexus`,
  `packages/frontend/api-clients/nexus`, and `docs`
- Procedure: Run the prescribed Nx generators in dependency order. Inspect
  generated project roots/tags/targets with Nx. Confirm Angular 22 or later,
  NestJS 12 or later, and MikroORM 7 or later before feature implementation.
  Check that public libraries and generated client are Nx projects and that
  import boundaries exclude app/service/docs imports.
- Expected: All required projects and targets exist with the prescribed
  platform tags and compatible framework versions; no project imports an app,
  microservice, or docs.

### VER-002
- Requirement: `nexus-authentication` — Users authenticate with email and
  password
- Acceptance: AC-001 — An invited user signs in; Invalid credentials are
  rejected
- Scope: Auth domain/application/HTTP/persistence, session cookies, app sign-in
  page, and credentialed generated-client adapter
- Procedure: RED: assert invited-user login establishes a session and invalid
  credentials return a generic failure without account enumeration. GREEN:
  implement password hashing and session behavior. REFACTOR: retain the
  assertions and verify session expiry/logout. Run focused use-case/controller
  tests and PostgreSQL integration tests.
- Expected: Valid credentials create an authenticated session; invalid
  credentials do not reveal account existence; logout/expiry invalidates the
  session; passwords are never persisted in plaintext.

### VER-003
- Requirement: `nexus-authentication` — Authenticated operations enforce role
  permissions; `nexus-teams` — Teams manage membership and roles
- Acceptance: AC-001 — A viewer attempts to modify a project; An Admin invites
  a Manager
- Scope: Team membership, invitations, role authorization in service use
  cases/controllers, and role-aware app actions
- Procedure: RED/GREEN/REFACTOR each role boundary through service public
  operations. Cover Admin, Manager, Member, and Viewer; verify denied mutations
  leave persistent state unchanged. Verify invitation role assignment and
  unauthorized cross-team reads.
- Expected: Server-side checks enforce each role and team boundary. Viewer
  mutation is rejected without side effects; authorized invitation records the
  selected role.

### VER-004
- Requirement: `nexus-projects` — Teams manage project details and lifecycle;
  Project progress reflects its tasks
- Acceptance: AC-002 — A manager creates a project; A manager archives a
  project; AC-004 — Task completion changes project progress
- Scope: Project domain, use cases, persistence, HTTP contract, migration, and
  app project list/detail/Kanban pages
- Procedure: RED/GREEN/REFACTOR for create/update/archive/delete permissions
  and project fields. Verify the Kanban view reflects persisted status and
  progress is derived after task state changes. Run use-case tests and
  PostgreSQL integration tests.
- Expected: Authorized project lifecycle changes persist; unauthorized changes
  are rejected; project progress matches task completion and active views omit
  archived projects.

### VER-005
- Requirement: `nexus-tasks` — Team members manage tasks and subtasks; Task
  dependencies prevent premature completion; Tasks support collaboration and
  attachments
- Acceptance: AC-003 — A task is assigned with an estimate; A prerequisite is
  incomplete; A member adds a comment and attachment
- Scope: Task domain/application/persistence/HTTP, dependencies, comments,
  attachment metadata and adapter, generated client, and task UI
- Procedure: RED/GREEN/REFACTOR each rule. Cover non-negative estimates,
  assignments, due dates, priorities, subtasks, blocked prerequisites,
  dependency cycles, comment authorization, attachment metadata validation, and
  failed writes. Run unit and PostgreSQL integration checks.
- Expected: Valid task changes persist and update workload inputs; blocked
  dependencies are identified; cycles and invalid values are rejected; failed
  mutations leave no partial writes.

### VER-006
- Requirement: `nexus-teams` — Teams configure weekly member capacity;
  `nexus-overview` — Dashboard identifies delivery risks
- Acceptance: AC-005 — Scheduled work exceeds weekly capacity; Remaining
  estimates exceed available capacity
- Scope: Capacity model, task estimate aggregation, dashboard risk query, and
  workload/risk UI
- Procedure: RED/GREEN/REFACTOR with exact-boundary cases: estimates equal to,
  below, and above weekly capacity; absent capacity; incomplete versus complete
  tasks; and remaining team capacity through the planned end date. Verify
  aggregates against persisted task and capacity records.
- Expected: Overload is reported only when incomplete scheduled estimates
  exceed configured capacity. Project capacity shortfall is visible; missing
  capacity/estimates are explicit and not coerced to zero.

### VER-007
- Requirement: `nexus-calendar` — Calendar displays and filters project work;
  Calendar reports planning conflicts
- Acceptance: AC-005 — A user filters upcoming deliveries; Scheduled entries
  exceed capacity
- Scope: Calendar queries, project/member filters, planned dates, capacity
  conflict indicators, and responsive calendar page
- Procedure: RED/GREEN/REFACTOR for date inclusion, each filter, combined
  filters, timezone/date boundaries, and a member over-capacity period. Verify
  unauthorized project entries are not returned.
- Expected: Calendar results include only authorized matching projects and
  members, preserve planned dates, and identify capacity conflicts at the
  correct period boundary.

### VER-008
- Requirement: `nexus-notifications` — NEXUS sends assignment and
  project-change notifications; NEXUS alerts members about deadlines
- Acceptance: AC-006 — A member receives a task assignment; An assigned task
  becomes overdue
- Scope: Transactional notification outbox, in-app inbox, email adapter,
  scheduled deadline evaluation, and notification UI
- Procedure: RED/GREEN/REFACTOR for assignment/project/deadline events,
  idempotent retries, provider failure, and transaction rollback. Verify a
  failed email delivery remains retryable and does not roll back a committed
  task mutation.
- Expected: In-app notification and email intent are created once for eligible
  events; failed delivery is observable and retryable; failed business
  transactions create neither mutation nor outbox entry.

### VER-009
- Requirement: `nexus-audit` — NEXUS records project audit history
- Acceptance: AC-004 — A member changes a task
- Scope: Actor attribution, audit persistence/query, authorization, project
  activity presentation, and mutation transaction boundary
- Procedure: RED/GREEN/REFACTOR for project/task mutations, changed-value
  capture, timestamps, access restrictions, and rollback. Verify history is
  append-only from the supported API and a failed mutation leaves no audit
  entry.
- Expected: Each successful mutation records the authenticated actor, affected
  record/project, action, changed value, and time; unauthorized members cannot
  read history.

### VER-010
- Requirement: NFR-004, AC-001 through AC-007
- Acceptance: AC-001 — Role-permitted actions; AC-002 — Project Kanban; AC-003 —
  Task management; AC-004 — Derived views remain consistent; AC-005 — Risk and
  calendar signals; AC-006 — Notifications; AC-007 — Responsive application
- Scope: `apps/nexus`, `packages/frontend/ui`,
  `packages/frontend/design-system`, generated client, and affected service
  contracts
- Procedure: Run primitive unit/interaction/keyboard checks and render each
  Storybook story in the preview iframe. Run app unit tests and Playwright flows
  for sign-in, role restrictions, projects, tasks, calendar, notifications, and
  mobile viewport navigation. Inspect visible focus and reduced-motion behavior.
- Expected: UI uses shared token-backed primitives; all required primitives
  render and support keyboard interaction; app scenarios work at desktop and
  mobile sizes without bypassing server authorization.

### VER-011
- Requirement: NFR-001 — OpenAPI-generated Angular client
- Acceptance: AC-004 — Task changes update dependent views
- Scope: `microservices/nexus/openapi.json`,
  `packages/frontend/api-clients/nexus`, and frontend HTTP adapters
- Procedure: Run the service OpenAPI generation target, regenerate the client,
  then regenerate again and verify no diff. Check controller module tags,
  contract compatibility, generated types, and that only frontend
  infrastructure imports generated code.
- Expected: OpenAPI reflects the service contract, generated output is
  reproducible, and consumers compile against generated types without editing
  generated files.

### VER-012
- Requirement: Workspace documentation for the new app, service, libraries,
  and design system
- Acceptance: AC-007 — Affected projects pass required build checks
- Scope: `docs/content/index.md`, workspace pages, NEXUS app/service pages,
  package READMEs, Zensical navigation and build
- Procedure: Build docs with `pnpm nx build docs`. Inspect
  `docs/site/index.html` for correct workspace/app/service sidebar labels and
  valid links. Confirm every required page heading is populated from its
  matching template.
- Expected: Zensical builds; navigation resolves to the workspace, app, and
  service pages; no required heading is empty.

### VER-013
- Requirement: All approved requirements and affected consumers
- Acceptance: AC-001 through AC-007
- Scope: All edit projects and the verification-only schema project identified
  in `impact.md`
- Procedure: Record the actual Git baseline SHA. Confirm targets, then run
  `pnpm nx affected -t lint typecheck test build`,
  `pnpm nx affected -t test-integration`, and
  `pnpm nx affected -t e2e`. Run any required explicit consumer checks omitted
  by affected analysis. Validate migrations and module boundaries.
- Expected: All required checks pass with recorded command, exit code, and
  evidence; missing targets are BLOCKED, not PASSED; all acceptance scenarios
  and failure boundaries have evidence.

### VER-014
- Requirement: NFR-001 — Shared typed Result contracts
- Acceptance: AC-007 — Affected shared projects pass their required test and
  build checks
- Scope: `packages/shared/arch`, its public exports, and service/app consumers
- Procedure: RED/GREEN/REFACTOR for success, failure, and mapping behavior.
  Run the library unit tests and build, then verify both service and app compile
  against the public API without importing platform-specific dependencies.
- Expected: The library exposes the minimum typed Result contract, passes its
  tests/build, and remains framework-free.

## Verification Results

### VER-001 result
- Status: PENDING
- Executed: Installer inspection only; `pnpm nx show projects --json`;
  `pnpm nx report`; plugin package resolution; plugin generator `--help` for
  Angular application and Nest service
- Observed: Baseline contains `@nx-clean-architecture/schema` only. Nx is
  24.2.0; runtime Angular, NestJS, and MikroORM packages are absent before
  scaffolding. The plugin resolves from
  `node_modules/@nx-clean-architecture/plugin/package.json`, and its app/service
  generators are available.
- Deviations: No product project has been generated, so framework version
  compatibility remains pending until scaffolding.

### VER-002 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-003 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-004 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-005 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-006 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-007 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-008 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-009 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-010 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-011 result
- Status: PENDING
- Executed: Not run
- Observed: No service or generated client exists
- Deviations: None

### VER-012 result
- Status: PENDING
- Executed: Not run
- Observed: `docs/` does not exist in the baseline
- Deviations: None

### VER-013 result
- Status: PENDING
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### VER-014 result
- Status: PENDING
- Executed: Not run
- Observed: No shared Result library implementation exists
- Deviations: None

### Final outcome

PENDING. Planning-time workspace inspection is not product verification. No
product tests or builds have been run, and the feature tasks remain unstarted.
