# Spec Delta

## Purpose

Manage the lifecycle, ownership, budget, schedule, status, and progress of projects coordinated by a NEXUS team.

## ADDED Requirements

### Requirement: Teams manage project details and lifecycle
NEXUS SHALL allow an authorized team member to create, edit, archive, and delete a project with objectives, planned dates, budget, responsible member, and status.

#### Scenario: A manager creates a project
- **GIVEN** an authenticated Manager belongs to a team
- **WHEN** the Manager creates a project with a name, objective, planned dates, budget, and responsible member
- **THEN** NEXUS stores the project under that team and makes it available to authorized members

#### Scenario: A manager archives a project
- **GIVEN** an active project belongs to the Manager's team
- **WHEN** the Manager archives the project
- **THEN** NEXUS marks the project archived and excludes it from active-project views

### Requirement: Project progress reflects its tasks
NEXUS SHALL calculate project progress from the completion state of its tasks and SHALL present the project through a Kanban board with its current status.

#### Scenario: Task completion changes project progress
- **GIVEN** a project contains incomplete tasks
- **WHEN** an authorized member completes one of the tasks
- **THEN** NEXUS recalculates and displays the project's progress from the updated task states
