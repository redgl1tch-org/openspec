# OpenSpec schema optimization report

## Executive summary

- Target schema:
- Source path:
- Optimized path:
- OpenSpec CLI version:
- Optimization mode: sibling copy / in-place
- Overall result:

## Baseline and context map

| Layer | Files/inputs | Loading scope | Main issue |
|---|---|---|---|
| Global context | | | |
| Artifact instructions | | | |
| Templates | | | |
| Apply/archive | | | |
| Auxiliary references | | | |
| Agent entrypoints | | | |

## Findings

| Priority | Finding | Evidence | Risk | Proposed action |
|---|---|---|---|---|

## Changes made

### `schema.yaml`

### Templates

### Auxiliary references

### Project config / agent entrypoints

### Files added, moved, removed

## Validation

| Check | Command / method | Result | Notes |
|---|---|---|---|

## Token and quality comparison

| Metric | Baseline | Optimized | Change | Measured or estimated |
|---|---:|---:|---:|---|

## Trade-offs and limitations

## Rollback and adoption

- Original schema location:
- Optimized schema location:
- How to select it:
- Config changes intentionally not made:
- Remaining manual actions:

## Parallelization assessment

- Execution environment/orchestrator:
- Parallel execution supported by runtime: yes / no / unknown
- Workspace isolation: shared / per-worktree / other
- OpenSpec store: none / shared checkout / dedicated checkout / unknown
- Recommended mode: serial / parallel / hybrid
- Task DAG / independent waves:
- File and shared-resource conflicts:
- Worker ownership and handoff rules:
- Integration and final verification:
- Structured execution manifest needed: yes / no; consumer:

| Metric | Serial baseline | Parallel result | Measured / estimated |
|---|---:|---:|---|
| Wall-clock time | | | |
| Peak / average workers | | | |
| Critical path | | | |
| Coordination + integration time | | | |
| Conflicts / retries | | | |
| Total tokens across all agents | | | |
| Verified completion | | | |
