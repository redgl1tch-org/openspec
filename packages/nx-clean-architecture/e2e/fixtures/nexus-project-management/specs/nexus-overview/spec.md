# Spec Delta

## Purpose

Give authorized team members a consolidated view of delivery progress, productivity, workload, and project risks.

## ADDED Requirements

### Requirement: Dashboard summarizes project and task activity
NEXUS SHALL show active projects, pending, completed and overdue tasks, overall progress, productivity statistics, and recent activity to authorized team members.

#### Scenario: A member opens the dashboard
- **GIVEN** a team has active projects and tasks in different states
- **WHEN** an authorized member opens the dashboard
- **THEN** NEXUS displays the team's current project, task, progress, and activity summaries

### Requirement: Dashboard identifies delivery risks
NEXUS SHALL flag a project at risk when it has overdue work, a blocked dependency, or remaining task estimates exceeding team capacity available before the planned project end date.

#### Scenario: Remaining estimates exceed available capacity
- **GIVEN** a project has incomplete estimated work and a planned end date
- **WHEN** the available team capacity before that date is less than the remaining estimate
- **THEN** NEXUS identifies the project as at risk and shows the capacity shortfall
