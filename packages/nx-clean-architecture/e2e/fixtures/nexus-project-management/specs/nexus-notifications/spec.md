# Spec Delta

## Purpose

Notify team members about assignments, project changes, and deadlines through NEXUS and email.

## ADDED Requirements

### Requirement: NEXUS sends assignment and project-change notifications
NEXUS SHALL create an in-app notification and send an email when a member receives a task assignment or when an accessible project changes.

#### Scenario: A member receives a task assignment
- **GIVEN** a task is assigned to a team member
- **WHEN** the assignment is committed
- **THEN** NEXUS creates an in-app notification and queues an email for that member

### Requirement: NEXUS alerts members about deadlines
NEXUS SHALL notify the responsible member about an upcoming task deadline and an overdue incomplete task through an in-app notification and email.

#### Scenario: An assigned task becomes overdue
- **GIVEN** an assigned task has passed its due date and remains incomplete
- **WHEN** the overdue condition is evaluated
- **THEN** NEXUS creates an in-app alert and queues an email for the responsible member
