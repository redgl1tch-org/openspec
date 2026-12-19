# Design

## Context
Read `references/change-types/feature.md`, `references/architecture/{frontend,microservices,packages}.md` and `references/conventions/{typescript,naming,error-handling,dependencies}.md` from the installed schema.

## Architecture
Keep the profile editor and the customers service independent. Compose each domain's repository and command in its own module. Only infrastructure uses the generated client.

## Affected Components
Add a controller, DTOs and command in `customers-service`. Regenerate `customers-client`. In `portal`, connect the profile form, facade, command and HTTP repository. Verify `profile-summary` without modifying it.

## Domain Model
Reuse the customer's email value object and normalization policy. A repository update may yield `EmailAlreadyInUse`; no ORM errors cross the port.

## Use Cases
`ChangeEmailCommand.exec` accepts `ChangeEmailInput` with the requested address and, on the server, the current customer's identity from request context. Return `Result<ChangeEmailOutput, EmailAlreadyInUse>` asynchronously. The output contains the saved email.

## Data Flow
Form submission → facade → portal command → HTTP repository → generated client → service controller → service command → repository. Map the committed result back through the same boundaries.

## API Design
Add `PATCH /customers/me/contact-email` with an email field, returning 200 with the saved email or 409 with `EMAIL_ALREADY_IN_USE`. Validate input at the boundary and document both responses. Do not change the existing read shape.

## Persistence Design
Use the existing unique constraint. Translate conflicts for that constraint only after rollback. Verify persisted state through a fresh context.

## State Management
Expose pending, saved and rejected states via read-only Signals. Replace the displayed email only after success. Show localized conflict feedback on rejection.

## Error Handling
Map the documented conflict to the portal's business error. Do not label an unavailable service as a duplicate email.

## Decisions
ADR-001: prefer an atomic update over a preflight lookup; this avoids stale availability results but requires mapping a persistence conflict.

## Risks and Trade-offs
If the existing constraint is absent, pause for revised migration scope. Do not silently add a destructive data cleanup.
