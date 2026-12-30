# Spec Delta

## Purpose

Present project tasks and milestones in a calendar so teams can coordinate due dates and detect schedule conflicts.

## ADDED Requirements

### Requirement: Calendar displays and filters project work
NEXUS SHALL display task due dates and project milestones and SHALL allow authorized users to filter calendar entries by project and responsible member.

#### Scenario: A user filters upcoming deliveries
- **GIVEN** a team has tasks and milestones across multiple projects and members
- **WHEN** an authorized user filters the calendar by a project and responsible member
- **THEN** NEXUS displays only matching entries and their planned dates

### Requirement: Calendar reports planning conflicts
NEXUS SHALL identify overlapping scheduled work that exceeds a member's configured weekly capacity.

#### Scenario: Scheduled entries exceed capacity
- **GIVEN** a member's scheduled task estimates exceed the member's capacity in a calendar period
- **WHEN** an authorized user views that period
- **THEN** NEXUS identifies the capacity conflict
