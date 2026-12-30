# Spec Delta

## Purpose

Organize NEXUS users into teams, manage invitations and responsibilities, and make member capacity available for project planning.

## ADDED Requirements

### Requirement: Teams manage membership and roles
NEXUS SHALL allow an authorized Admin to create a team, invite users by email, manage membership, and assign each member one of the Admin, Manager, Member, or Viewer roles.

#### Scenario: An Admin invites a Manager
- **GIVEN** an authenticated Admin belongs to a team
- **WHEN** the Admin invites a user and assigns the Manager role
- **THEN** NEXUS records the invitation and the role for that team membership

### Requirement: Teams configure weekly member capacity
NEXUS SHALL allow an authorized team member to set a member's weekly available hours and SHALL calculate scheduled workload from incomplete assigned task estimates.

#### Scenario: Scheduled work exceeds weekly capacity
- **GIVEN** a member has a configured weekly capacity
- **WHEN** incomplete tasks assigned to that member total more estimated hours for the week than that capacity
- **THEN** NEXUS marks the member as overloaded for that week
