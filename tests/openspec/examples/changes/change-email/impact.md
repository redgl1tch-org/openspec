# Impact

## Affected Projects
This example assumes the following graph. Confirm it with `pnpm nx show projects` and the project graph before implementation.

- Edit `customers-service` (backend, microservice, customers): publish the operation.
- Regenerate `customers-client` (frontend, library, customers): consume the OpenAPI document.
- Edit `portal` (frontend, app, customers): import the generated client through the repository adapter.
- Verify `profile-summary` (frontend, library, shared): consumes the existing profile response only.

## Affected Domains
The service owns customer email uniqueness. The portal's profile domain owns presentation.

## Affected Layers
Service: domain, application, HTTP and persistence. Portal: application, HTTP, state, page and UI.

## Dependencies
The client is generated from an HTTP contract, not a direct import from the service. No new runtime dependency.

## Shared Packages
Reuse the existing shared `Result`. No shared business entity.

## API Contracts
Add a contact-email operation; keep profile reads unchanged. No events change.

## Data Impact
The example assumes a unique constraint on the normalized contact email already exists. Confirm it before coding. No migration under that assumption.

## Breaking Changes
None planned. Compare OpenAPI and typecheck `profile-summary` for NFR-001.

## Risks
An availability check alone can race. Rely on the unique constraint and verify the losing write leaves both profiles consistent.
