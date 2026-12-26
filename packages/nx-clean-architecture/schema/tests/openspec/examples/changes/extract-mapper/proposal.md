# Proposal

## Change Type
`refactor`

## Why
The customers repository mixes database operations with repeated field conversions. A focused mapper makes both directions independently testable.

## What Changes
Move the existing conversions into the persistence adapter's mapper. Preserve its observable behavior.

## Goals
One implementation per conversion and identical outcomes for the same inputs.

## Non-Goals
No new normalization, schema change, transport change or public export.

## Capabilities
No requirements change. Set `skip_specs: true` in the change's `.openspec.yaml` and omit delta files.

## Success Criteria
- AC-001: existing reads produce equivalent domain values and failures.
- AC-002: existing writes persist identical fields, including optional values.

## Constraints
NFR-001: keep the public repository contract and dependency direction unchanged.

## Open Questions
None for the example.
