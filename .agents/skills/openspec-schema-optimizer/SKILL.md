---
name: openspec-schema-optimizer
description: Audits and optimizes an existing OpenSpec custom schema end to end, including schema.yaml, every artifact template, auxiliary reference files, project configuration, and agent parallelization readiness. Use when reducing context/tokens, simplifying workflows, improving planner/implementer/reviewer handoffs, making task plans safely parallelizable, or reviewing a custom schema without breaking behavior.
compatibility: Requires access to the project filesystem. OpenSpec CLI is strongly recommended for schema and workflow validation; inspect the installed version before changing version-sensitive fields.
metadata:
  version: "1.1.0"
  category: agent-workflows
---

# OpenSpec Custom Schema Optimizer

Optimize the **whole custom schema system**, not just `schema.yaml`. Treat the schema, templates, auxiliary references, project config, and any agent-facing instructions that point to them as one context-delivery system.

## Operating principles

1. **Preserve behavior before reducing tokens.** Identify the workflow's purpose, required outputs, constraints, and downstream consumers before editing. Never remove a requirement merely because it is verbose.
2. **Optimize what agents actually receive.** Distinguish always-injected content, artifact-specific instructions/templates, conditionally read references, and files that are not loaded at runtime.
3. **Do not invent OpenSpec features.** Check the installed CLI version and current OpenSpec documentation before using a field or behavior. Do not add speculative fields such as generic `optional`, conditional artifacts, includes, or template variables unless the installed version explicitly supports them.
4. **Prefer progressive disclosure.** Keep the entrypoint and per-artifact instructions compact; put genuinely specialized material in small references and state exactly when an agent should read each one.
5. **Make the smallest coherent change.** Remove duplication, not useful constraints. Avoid redesigning artifact topology unless the current workflow requires it.
6. **Keep a rollback path.** By default, create a sibling optimized schema (for example, `<name>-optimized`) and leave the original and project default untouched. Edit in place only when the user explicitly requests it or the task clearly requires it. Never overwrite an existing destination without checking first.
7. **Optimize parallelism without pretending OpenSpec is a scheduler.** Artifact `requires` controls artifact readiness. Implementation task scheduling, worker dispatch, code workspace isolation, and conflict resolution belong to the agent runtime/orchestrator unless the installed OpenSpec version explicitly documents otherwise. Produce a parallel-ready plan only when a real executor can consume it.
8. **Be honest about token measurements.** Exact counts require the tokenizer/model used by the target agent. Otherwise report character/word counts or a clearly labelled token estimate, not exact token savings.

## Workflow

### 1. Locate and establish the baseline

- Identify the repository root and OpenSpec root. Do not assume the current directory is the project root.
- Inspect `openspec version`, `openspec schemas`, and `openspec schema which <name>` when available. Resolve the schema actually used by the project (`openspec/config.yaml`, change metadata, or command overrides can affect selection).
- Identify the target schema from the user's path/name. If several are plausible, prefer the schema selected by the project configuration and report that choice. Ask only when the target cannot be inferred safely.
- Inventory the full schema directory recursively: `schema.yaml`, all templates, nested Markdown/text references, examples, snippets, scripts, indexes, and other helper files. Also inspect the relevant `openspec/config.yaml`, agent skills/rules that mention the schema, and representative change artifacts when available.
- Record a baseline before editing:
  - file tree and file sizes;
  - artifact IDs, output paths/globs, templates, dependency graph, and apply settings;
  - instruction payloads returned by OpenSpec for create, each artifact, and apply (use a representative existing change for change-scoped commands);
  - per-file and aggregate character/word counts; model-token counts only when the correct tokenizer is available;
  - current validation results and any existing workflow conventions that must remain.
- Do not create a real change or mutate project configuration just to measure a baseline. Use read-only commands or an isolated temporary fixture.

### 2. Map the context-loading behavior

Classify every relevant file into these categories and record the evidence:

| Class | Examples | Optimization approach |
|---|---|---|
| Always injected | `config.yaml` `context`; OpenSpec-wide agent instructions | Keep minimal, stable, and truly global |
| Artifact-specific | `schema.yaml` artifact `instruction`; matching `config.yaml` `rules`; that artifact's template | Remove duplication and make each part's responsibility clear |
| Operation-specific | `apply.instruction`; `operations.apply` / `operations.archive`; lifecycle actions at matching hooks | Keep scoped to the operation and checkpoint |
| On-demand reference | Helper docs or examples explicitly named by an instruction/skill | Split by topic; add precise read triggers; avoid loading by default |
| Not known to be loaded | Unreferenced files, unused examples, stale docs | Flag as orphan/stale; do not assume they cost prompt tokens or delete without checking intent |

Important: a file merely existing under a schema's `references/` (or any other folder) does **not** mean OpenSpec injects it. Verify the mechanism that causes the agent to read it. OpenSpec templates are supplied as output formats; auxiliary files need an explicit instruction, skill, tool, or other documented loader to enter context.

### 3. Audit the workflow and contracts

Evaluate:

- Whether each artifact has a distinct purpose and a real downstream consumer.
- Whether artifact count and dependencies are proportionate to change types. Avoid forcing design/specification documents for changes that do not need them, but do not drop requirements from workflows that depend on them.
- Whether `requires` forms the intended directed acyclic graph and artifact ordering is deterministic.
- Whether `generates` paths/globs are relative, minimal, unambiguous, and consistent with actual outputs.
- Whether `apply.requires` gates implementation correctly and `apply.tracks` exactly matches the corresponding task artifact's `generates` value when progress tracking is intended.
- Whether output file names, artifact IDs, rule keys, references, scripts, examples, and agent instructions agree.
- Whether custom workflows depend on undocumented or version-specific behavior.

If genuinely different change classes need different artifact sets, prefer separate explicit schemas (or documented profiles supported by the installed version) over pretending the schema supports generic conditional artifacts.

Also distinguish the artifact DAG from the implementation task DAG. OpenSpec artifact `requires` does not parallelize checkbox tasks. Assess whether the downstream environment has a real dispatcher/orchestrator before adding task scheduling metadata.

### 4. Audit `schema.yaml`

- Check every field against the installed OpenSpec contract. Preserve required fields and supported types.
- Keep artifact `description` short and useful; it is sent in instructions and should identify the output's purpose, not restate the full policy.
- Keep `instruction` operational: what to produce, what to consult, what to avoid, and any acceptance criteria specific to that artifact.
- Do not duplicate the template's headings or copy global project context into every artifact instruction.
- Use `requires` only for true prerequisites. A dependency is a workflow gate, not a way to express a soft preference.
- Keep `apply.instruction` focused on implementation behavior, verification, blockers, and task tracking; avoid repeating all planning guidance.
- Do not add empty or redundant apply configuration when defaults already provide the required behavior.

### 5. Audit every template

For each template:

- Identify which information belongs in the document and which belongs in its instruction.
- Keep only sections that downstream agents, reviewers, or humans use.
- Remove repeated project descriptions, duplicated constraints, generic software-engineering advice, and long explanatory comments that restate the section heading.
- Prefer concise headings and compact, unambiguous prompts. Use examples only when they materially reduce ambiguity; keep examples small and representative.
- Make boundaries explicit: problem vs. solution, requirement vs. implementation, decision vs. rationale, task vs. verification.
- Ensure tasks are actionable, ordered, independently verifiable, and contain a useful validation path where appropriate.
- Preserve required formatting/semantics used by OpenSpec or downstream automation. Keep a top-level Markdown title as the first line unless the installed version or an established project convention explicitly says otherwise.
- Avoid introducing placeholders or syntax that agents may copy literally into finished artifacts.

### 6. Audit auxiliary reference files

Read and classify **all files that belong to the custom schema's supporting system**, including nested references and examples. For each file determine:

- Who consumes it (planner, implementer, reviewer, human maintainer, script, CI).
- When it is needed and what points the agent to it.
- Whether it repeats `context`, `rules`, artifact instructions, templates, codebase docs, or another reference.
- Whether it is current, actionable, and small enough for its purpose.

Then:

- Keep references modular by task/topic (for example, API contracts, migration policy, test strategy, review checklist), not one large handbook.
- Add a short index/router only when multiple references exist; the index should state **when** to open each file, not summarize every file at length.
- Put detailed rules in the narrowest applicable place. A rule needed only by reviewers should not be loaded by planners or implementers.
- Prefer pointing to the source of truth (file/path/command) over copying large chunks of codebase documentation. Tell the agent what to inspect and what question it should answer.
- Remove or consolidate duplicated and stale references only after checking inbound links, commands, skills, and team conventions.
- Never claim an auxiliary file is dynamically included unless a supported mechanism actually loads it.

### 7. Audit parallelization readiness

Read `references/parallelization-playbook.md` when optimizing task plans, multi-agent handoffs, or concurrent execution. Determine the runtime/orchestrator and workspace model before changing the schema. Audit task dependencies, file ownership/read-write sets, shared resources, worker context, concurrency limits, and integration/review. Do not add structured scheduling metadata or extra artifacts unless an identified consumer will use them.

Classify the target workflow as serial, parallel, or hybrid. For parallel/hybrid changes, define independent task waves and explicit serialization/conflict rules. Ensure a single owner updates shared OpenSpec planning files unless isolated store checkouts and a merge protocol are deliberately configured.

### 8. Audit project configuration and agent entrypoints

Inspect only the configuration/instructions relevant to this schema, but do not ignore them:

- `context`: information is broadly injected; retain only stable facts and hard constraints that truly apply to every artifact and operation.
- `rules`: keep artifact-specific writing constraints here only when they are not better owned by the schema itself. Avoid duplicating `schema.yaml` instructions.
- `operations`: keep guidance scoped to the operations that consume it (notably apply/archive as supported by the installed version).
- `lifecycle`: use for discrete checkpoint actions, not as a dumping ground for long standing instructions.
- `references` / stores: check whether they add indexes, summaries, or actual content to the prompt; follow the installed version's exact behavior.
- Agent skills, `AGENTS.md`, command prompts, or custom scripts: inspect references to the schema and make sure they do not load the same helper material globally and again per artifact.

Do not change unrelated project configuration or switch the project's default schema unless the user requested it.

### 9. Produce an optimization proposal, then edit

Before substantial edits, summarize the findings briefly:

- highest-impact token/context problems;
- workflow or correctness risks;
- intended changes and expected trade-offs;
- files to add, change, move, or retire.

Then implement a coherent optimized copy or in-place revision according to the user's intent. Keep the original as rollback when possible. Update all paths, links, indexes, and examples affected by file moves/renames.

Prioritize in this order:

1. Remove always-injected duplication.
2. Remove duplicated content between instructions and templates.
3. Narrow artifact dependencies and remove documents with no consumer, where safe.
4. Convert long, rarely needed guidance into focused on-demand references.
5. Shorten templates while preserving required outputs.
6. Deduplicate or retire stale auxiliary files and update all inbound references.
7. Shorten wording only after the context architecture is sound.
8. Improve task granularity, dependencies, file ownership, worker handoffs, and integration only when parallel execution is a real requirement.

### 10. Validate structurally and behaviorally

Run the strongest checks available:

1. `openspec schema validate <schema-name> --verbose` (or the supported equivalent shown by `openspec schema validate --help`).
2. `openspec schema which <schema-name>` to confirm the optimized copy resolves from the expected location.
3. Inspect resolved templates with `openspec templates` if supported by the installed version.
4. Generate/read instruction payloads for `create`, every artifact, and `apply` using a representative isolated change; verify only intended context is present.
5. Check every local reference/path and every renamed/moved file. Search for stale references to old names and paths.
6. Validate at least one representative change through the normal workflow where practical. Do not archive, sync main specs, or mutate production changes as a side effect of testing.
7. Run project-specific lint/tests/scripts if the schema has them.
8. If parallel execution is in scope, validate task IDs/dependencies, acyclicity, task/file ownership conflicts, orchestrator parsing, worker isolation, integration steps, and the OpenSpec checkbox tracking path. Use a disposable worktree/fixture for concurrency tests; do not launch concurrent writers against the user's live shared workspace.

Remember that OpenSpec's schema validator checks structural concerns such as YAML/schema shape, template existence, artifact IDs, and dependency cycles. It does **not** prove that an artifact's content is semantically good, that every misspelled/unknown YAML key is caught, or that a task list is high quality. Add manual checks for those cases.

If `apply.tracks` is used, make its string value exactly match the relevant artifact's `generates` string when that relationship is intended; a merely equivalent-looking glob/path can prevent progress attribution.

### 11. Measure and report

Compare before/after using the same scope:

- raw chars and words per injected instruction payload;
- real model-token counts with the target tokenizer, if available;
- template/reference file sizes and number of files expected to be read per role;
- number of artifacts and dependencies;
- number of global vs. scoped instructions;
- task count, dependency edges, independent task waves, and maximum safe parallel width;
- validation outcomes and representative workflow quality;
- where parallelism is implemented: OpenSpec planning convention, agent runtime, external orchestrator, Git worktrees, or dedicated OpenSpec store checkouts.

Separate **direct prompt savings** from **potential savings** (e.g. references that are now opened only on demand). Do not count unreferenced files as runtime prompt savings unless they were previously read by an agent. Record estimates and assumptions.

## Required final response

Report:

1. **Target and compatibility:** schema name/path, OpenSpec CLI version, and any uncertainty.
2. **What changed:** grouped into `schema.yaml`, templates, auxiliary references, config/agent entrypoints.
3. **Why it is better:** removed duplication, context routing, workflow simplification, handoff improvements, and safe parallelization improvements.
4. **Parallelization:** serial/parallel/hybrid classification, task DAG, independent waves, file/resource conflicts, orchestrator assumptions, workspace/store isolation, and integration plan.
5. **Validation:** exact commands and pass/fail results; list checks not run.
6. **Token and execution impact:** before/after counts with methodology; parallelism metrics and estimates clearly distinguished.
7. **Rollback/use:** where the original remains, how to select the optimized schema, and any manual follow-up.

Never claim a validation passed or token reduction was measured unless the relevant command/count was actually run.

## Reference loading

Read only the reference files needed for the current phase:

- `references/openspec-contract.md` when interpreting fields, paths, dependency semantics, config injection, CLI validation, or version compatibility.
- `references/optimization-playbook.md` when deciding what to simplify, where to put instructions, or how to restructure templates and auxiliary docs.
- `references/measurement-and-regression.md` when capturing a baseline, comparing token usage, testing representative workflows, or preparing the final report.
- `references/parallelization-playbook.md` when analyzing task graphs, multi-agent execution, concurrency, file conflicts, worktrees, stores, or parallel-efficiency metrics.
- `references/audit-report-template.md` when producing a detailed audit or change report.
