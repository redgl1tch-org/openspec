# Spec Delta

## Purpose

Coordinate project work through assignable tasks, explicit dependencies, due dates, effort estimates, collaboration, and task history.

## ADDED Requirements

### Requirement: Team members manage tasks and subtasks
NEXUS SHALL allow an authorized team member to create and update tasks and subtasks with an assignee, priority, due date, estimated effort, and completion state.

#### Scenario: A task is assigned with an estimate
- **GIVEN** an authorized member is working in a project
- **WHEN** the member creates a task with an assignee, priority, due date, and estimated hours
- **THEN** NEXUS stores the task and includes its estimate in the assignee's scheduled workload

### Requirement: Task dependencies prevent premature completion
NEXUS SHALL identify incomplete prerequisite tasks and SHALL prevent a dependent task from being reported as unblocked until its prerequisites are complete.

#### Scenario: A prerequisite is incomplete
- **GIVEN** a task depends on an incomplete task
- **WHEN** a team member views the dependent task
- **THEN** NEXUS identifies the dependency as blocking the task

### Requirement: Tasks support collaboration and attachments
NEXUS SHALL allow authorized project members to add comments and file attachments to a task and SHALL retain those entries with the task.

#### Scenario: A member adds a comment and attachment
- **GIVEN** an authorized member can access a task
- **WHEN** the member adds a comment and attaches a file
- **THEN** NEXUS makes both entries available in the task's collaboration history
