# OpenSpec Schema Optimizer

An Agent Skill for auditing and optimizing OpenSpec custom schemas end to end:

- `schema.yaml`, artifact dependencies, and apply behavior
- every artifact template
- auxiliary references, examples, indexes, and helper files
- relevant `openspec/config.yaml` context/rules/operations/lifecycle
- agent skills, rules, and prompts that load or refer to the schema
- token/context efficiency and progressive disclosure
- task DAG quality, safe parallelization readiness, worker handoffs, file/resource conflicts, and integration
- structural validation, representative workflow checks, and before/after measurement

## Install

Copy the `openspec-schema-optimizer/` directory into the skills directory supported by your agent runtime. Keep the directory name aligned with the `name` in `SKILL.md`.

## Use

Ask the agent to run `openspec-schema-optimizer` against a schema path or schema name. Example:

> Audit and optimize `openspec/schemas/my-workflow` end to end. Preserve behavior, create a sibling optimized schema, validate it, reduce unnecessary context, and make implementation tasks safely parallelizable for our orchestrator.

The skill defaults to a sibling optimized copy and leaves the original schema and project default untouched unless the user explicitly asks for in-place edits or a default-schema switch.

## Important boundary

OpenSpec's artifact `requires` defines planning artifact readiness; it is not an implementation task scheduler. The skill distinguishes native OpenSpec behavior from task metadata that an external agent runtime/orchestrator must consume. It does not add parallel execution manifests unless a real consumer exists. It also distinguishes code worktree isolation from OpenSpec store checkout isolation.

## Structure

```text
openspec-schema-optimizer/
├── SKILL.md
├── README.md
└── references/
    ├── audit-report-template.md
    ├── measurement-and-regression.md
    ├── openspec-contract.md
    ├── optimization-playbook.md
    └── parallelization-playbook.md
```
