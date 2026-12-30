# Proposal

## Change Type

feature

## Why

Teams need one place to plan projects, coordinate work, and understand delivery risk. The installer creates a fresh Nx workspace with the nx-clean-architecture plugin but no product application or service, so NEXUS must establish its application, service, and shared boundaries before delivering the requested workflows.

## What Changes

- Create the NEXUS Angular application and NestJS service on the installed nx-clean-architecture stack.
- Add project and task management, including Kanban, dependencies, comments, attachments, ownership, deadlines, effort estimates, budgets, and change history.
- Add teams, invitations, and four roles: Admin, Manager, Member, and Viewer. Authenticate users with email and password.
- Add dashboard, calendar, workload and risk views. Members have weekly capacity; task changes update project progress and related views.
- Deliver in-app and email notifications for assignments, project changes, and due-date alerts.
- Add an auditable history that identifies the user and records each project-level change.
- Create the design-system, UI, generated API-client, and Zensical documentation projects required by the new application and service.

## Goals

- Deliver one coherent web platform for the project, task, and team workflows in the NEXUS product definition.
- Enforce role permissions at the service boundary and present only permitted actions in the application.
- Keep project progress, workload, risk, calendar, notifications, and audit history consistent with task changes.
- Preserve testable domain and application boundaries in the Angular and NestJS projects.

## Non-Goals

- External SSO, native mobile applications, push notifications, billing, and integrations with third-party project-management tools.
- A general-purpose resource-planning system beyond project budgets, task attachments, team capacity, and member workload.
- Production hosting or organization-specific infrastructure provisioning.

## Capabilities

### New Capabilities

- `nexus-authentication`: email/password sign-in and authenticated sessions.
- `nexus-projects`: project lifecycle, objectives, dates, budgets, ownership, progress, and Kanban views.
- `nexus-tasks`: tasks, subtasks, assignments, priority, deadlines, effort estimates, dependencies, comments, attachments, and task history.
- `nexus-teams`: teams, invitations, membership, responsibilities, weekly member capacity, and Admin/Manager/Member/Viewer permissions.
- `nexus-overview`: dashboard, productivity, workload, overdue work, blocked dependencies, and project-risk indicators based on remaining estimates versus available capacity and project dates.
- `nexus-calendar`: task and milestone calendar, project/responsible filters, and planning-conflict detection.
- `nexus-notifications`: in-app and email assignment, project-change, and deadline notifications.
- `nexus-audit`: actor-attributed project activity and modification history.

### Modified Capabilities

None. The generated workspace has no existing product specifications.

## Success Criteria

- AC-001: A user can sign in and only perform project, team, and task actions allowed by their role.
- AC-002: A team can create and manage projects and view project progress in a Kanban board.
- AC-003: Users can manage assigned tasks, subtasks, dependencies, comments, attachments, priorities, due dates, and effort estimates; teams can set weekly member capacity.
- AC-004: Completing or changing a task updates project progress, workload, calendar entries, notifications, and audit history consistently.
- AC-005: The dashboard and calendar identify overdue tasks, blocked dependencies, members whose scheduled estimates exceed weekly capacity, upcoming deliveries, and projects whose remaining estimates exceed available team capacity before the project end date.
- AC-006: Assignment, project-change, and deadline notifications are available in-app and delivered by email.
- AC-007: The application is usable on desktop and mobile viewport sizes, and the affected Nx projects pass their required test and build checks.

## Constraints

- NFR-001: Use the installed schema stack: Angular 22, NestJS 12, MikroORM 7, PostgreSQL, strict TypeScript, typed Result contracts, and OpenAPI-generated Angular clients.
- NFR-002: Enforce authorization in backend use cases/controllers; client-side visibility is not an authorization boundary.
- NFR-003: Persist task and project changes so derived progress, audit records, and notifications do not report success when the underlying mutation fails.
- NFR-004: Use the nx-clean-architecture generators where the schema prescribes them, and keep UI primitives in the shared design-system/UI projects.
- NFR-005: Keep the email transport behind a configurable adapter; provider credentials are environment configuration, not source-controlled data.
- NFR-006: Calculate workload from incomplete task estimates and configured weekly member capacity; flag project risk for overdue work, blocked dependencies, or insufficient remaining team capacity before the project end date.

## Open Questions

None. Role names, authentication method, and notification channels were confirmed by the product owner.
