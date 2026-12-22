# OpenSpec Schema Optimizer

An Agent Skill for auditing and optimizing OpenSpec custom schemas end to end:

- `schema.yaml` and artifact dependency/apply behavior
- every artifact template
- auxiliary references, examples, indexes, and helper files
- relevant `openspec/config.yaml` context/rules/operations/lifecycle
- agent skills, rules, and prompts that load or refer to the schema
- structural validation, representative workflow checks, and token measurement

## Install

Copy the `openspec-schema-optimizer/` directory into the skills directory supported by your agent runtime. The directory must retain this exact name because it matches the `name` in `SKILL.md`.

## Use

Ask the agent to run `openspec-schema-optimizer` against a schema path or schema name. Example:

> Audit and optimize `openspec/schemas/my-workflow` end to end. Preserve behavior, create a sibling optimized schema, validate it, and report measured versus estimated token savings.

The skill defaults to a sibling optimized copy and leaves the original schema and project default unchanged unless the user explicitly asks for in-place edits or a default-schema switch.

## Structure

```text
openspec-schema-optimizer/
├── SKILL.md
├── README.md
└── references/
    ├── audit-report-template.md
    ├── measurement-and-regression.md
    ├── openspec-contract.md
    └── optimization-playbook.md
```
