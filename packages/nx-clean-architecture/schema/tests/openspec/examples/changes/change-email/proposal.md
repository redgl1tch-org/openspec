# Proposal

## Change Type
`feature`

## Why
Customers can view their email address in their profile but cannot correct it themselves.

## What Changes
Let customers replace their contact email with an available address and explain when an address is already in use.

## Goals
Show the saved address after reload. Keep the previous address on rejection.

## Non-Goals
Changing sign-in credentials, notification preferences or other customers' profiles.

## Capabilities
### New Capabilities
- `customer-email`: update the current customer's contact email without assigning the same address to two customers.

### Modified Capabilities
None.

## Success Criteria
- AC-001: an available address is saved and visible after reload.
- AC-002: a duplicate is rejected without changing either profile.

## Constraints
NFR-001: existing profile readers must continue working without a client upgrade.

## Open Questions
None for this illustrative workspace.
