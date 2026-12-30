# Spec Delta

## Purpose

Make project activity traceable by retaining who changed project data and what changed.

## ADDED Requirements

### Requirement: NEXUS records project audit history
NEXUS SHALL record the authenticated actor, affected project, action, and timestamp for each successful project or task mutation and SHALL expose that history only to authorized team members.

#### Scenario: A member changes a task
- **GIVEN** an authenticated member is authorized to update a task
- **WHEN** the member changes the task's due date
- **THEN** NEXUS records the actor, task, project, changed value, and time in project activity
