# Spec Delta

## Purpose

Authenticate NEXUS users with email and password and ensure each operation is authorized against the user's active team role.

## ADDED Requirements

### Requirement: Users authenticate with email and password
NEXUS SHALL allow an invited user to establish an authenticated session with valid email and password credentials and SHALL reject invalid credentials without disclosing whether an account exists.

#### Scenario: An invited user signs in
- **GIVEN** an invited user has valid credentials
- **WHEN** the user signs in
- **THEN** NEXUS establishes an authenticated session for that user

#### Scenario: Invalid credentials are rejected
- **GIVEN** a user submits invalid credentials
- **WHEN** the sign-in request is processed
- **THEN** NEXUS rejects the request with a generic authentication error

### Requirement: Authenticated operations enforce role permissions
NEXUS SHALL authorize project, task, team, and audit operations using the authenticated user's active team role and SHALL reject unauthorized operations at the service boundary.

#### Scenario: A viewer attempts to modify a project
- **GIVEN** an authenticated Viewer belongs to a team
- **WHEN** the Viewer submits a project mutation
- **THEN** NEXUS rejects the operation and leaves project data unchanged
