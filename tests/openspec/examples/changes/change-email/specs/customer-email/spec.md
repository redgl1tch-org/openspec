# Spec Delta

## Purpose
Let a customer correct their contact email while keeping each address exclusive to one customer.

## ADDED Requirements

### Requirement: Update contact email
The system SHALL persist a valid, available contact email submitted by the current customer.

#### Scenario: Available email
- **GIVEN** no customer owns the requested address
- **WHEN** the customer saves the new contact email
- **THEN** the profile shows the new address after reload

### Requirement: Unique customer email
The system SHALL reject an email address already assigned to another customer.

#### Scenario: Email already in use
- **GIVEN** another customer owns the requested address
- **WHEN** a customer requests that address
- **THEN** the change is rejected
- **AND** the customer's previous address remains unchanged
- **AND** the other customer's profile remains unchanged
