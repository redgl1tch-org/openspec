# Optimization playbook

Use this file after the initial inventory and context map. The goal is to reduce the amount of information each agent must read while preserving the information needed for correct work.

## 1. Optimize the context graph, not isolated files

Model the workflow as a directed graph:

- **Producer:** which phase/agent writes each artifact or reference.
- **Consumer:** which later phase/agent reads it.
- **Load trigger:** what command, skill, instruction, or link causes it to enter context.
- **Lifetime:** every invocation, one artifact, one operation, or an exceptional case.

A file with no consumer may be removable or human-only. A file with one specialized consumer should not be loaded globally. A shared stable rule may belong in one global location, but only if it applies to every phase.

## 2. Put each kind of information in one owner

| Information | Preferred owner |
|---|---|
| Stable hard constraints that apply to every step | Minimal project `context` |
| Artifact-specific content rules | Artifact `instruction` or that artifact's `rules`, not both |
| Document shape / headings / required fields | Artifact template |
| Implementation procedure | `apply.instruction` / apply operation guidance |
| Archive procedure | Archive operation guidance |
| Discrete action at a workflow checkpoint | Lifecycle action |
| Specialized technical policy used only sometimes | On-demand reference |
| Existing codebase facts | Source files/docs, linked by path and a targeted inspection question |
| Actual work to deliver this change | Change tasks, not permanent project rules |

Avoid duplicating the same requirement across multiple layers. If the requirement must be visible in both planning and review, keep one canonical rule and make the other phase point to it when practical.

## 3. Instructions versus templates

Use the instruction for behavior and the template for shape.

**Instruction should answer:**

- What artifact is required and for whom?
- What sources must be consulted?
- What level of detail is appropriate?
- What must be included/avoided?
- What acceptance criteria define a good result?

**Template should answer:**

- What headings/fields make up the document?
- What content belongs under each heading?
- What compact structure must downstream tooling preserve?

A template comment is useful when it resolves a real ambiguity. It is wasteful when it repeats the heading or an instruction line verbatim. Keep examples only when the format cannot be inferred reliably.

## 4. Artifact design and handoffs

A healthy artifact has a distinct job and a concrete consumer. Common separations:

- Proposal: why, desired outcome, scope, non-goals, affected capabilities.
- Specs: observable behavior and acceptance scenarios, not implementation details.
- Design: decisions that materially affect implementation, alternatives/trade-offs only when relevant.
- Tasks: ordered, actionable, independently verifiable steps with relevant paths and verification.
- Review/check report: evidence of conformance, defects, and unresolved risk—not another copy of the plan.

These are examples, not mandatory artifacts. Match the user's workflow and the downstream agent's real needs. For small internal changes, a short proposal plus tasks may suffice; behavior changes may need specs; architectural changes may need design. Prefer separate schemas for materially different workflows instead of forcing every change through the same artifact set.

Good task:

```markdown
- [ ] 1.1 Validate refresh-token rotation in `src/auth/refresh-token.ts` and add a focused regression test.
```

Weak task:

```markdown
- [ ] Improve authentication.
```

Do not over-specify file paths before discovery when the path is uncertain. In that case ask the implementer to inspect and record the final path in the task or implementation notes.

## 5. Auxiliary references and progressive disclosure

For each auxiliary file, ensure there is a known trigger:

```text
references/
  README.md                 # tiny routing index, only if useful
  api-contracts.md          # read for API/schema changes
  data-migrations.md        # read for persistent data changes
  test-strategy.md          # read when choosing validation or tests
  security-review.md        # read for auth, permissions, secrets, PII
```

The index should be a routing table, not a miniature copy of all references:

| Read when | File | Purpose |
|---|---|---|
| API surface changes | `references/api-contracts.md` | Contract and compatibility rules |
| Persistent data changes | `references/data-migrations.md` | Migration, rollback, safety rules |

Use explicit wording in the appropriate artifact instruction or agent skill, for example: “If this change alters a public API, read `references/api-contracts.md`; otherwise do not load it.” Do not put all reference filenames in every artifact instruction if only one artifact/agent needs them.

Reference files should:

- State their scope and trigger near the top.
- Contain canonical rules, not repeated general advice.
- Link to source-of-truth code/docs rather than mirror large documents.
- Be independently understandable and small enough to load for one task.
- Avoid hidden transitive chains where one reference loads many more files without a clear need.

Unreferenced files do not automatically consume prompt tokens. Flag them as possible dead documentation, but do not count them as direct token savings unless there is evidence that agents previously loaded them.

## 6. Global and scoped guidance

A good global context is short and stable. It should usually contain only constraints that are both important and applicable across artifact creation, implementation, and archive.

Move details out of global context when they are:

- relevant only to implementation or review;
- derivable from package manifests, source, tests, or repository docs;
- duplicated in templates or dedicated references;
- temporary, change-specific, or rarely applicable.

Do not delete project facts simply because they are discoverable if rediscovery would be expensive or unreliable. Prefer a short path plus an inspection instruction when that reduces repeated explanation without making the agent guess.

## 7. Token-saving patterns that retain clarity

Prefer:

- short imperative sentences;
- one rule per line when that improves scanning;
- precise verbs: inspect, compare, preserve, verify, stop;
- explicit conditions: “Only if the change modifies persisted data…”;
- exact paths/commands when stable;
- a concise index and narrow references;
- examples only for tricky output formats.

Avoid:

- generic “best practices” paragraphs;
- motivational prose and repeated role descriptions;
- repeated explanations of the project stack;
- restating template headings in instructions;
- copying existing specs or docs into change artifacts;
- loading reviewer policies for a planner;
- long reference indexes copied into every artifact;
- over-compressed shorthand that becomes ambiguous and causes retries.

## 8. When not to optimize further

Do not shorten content when it is a critical invariant, safety/security constraint, compatibility rule, migration requirement, acceptance condition, or an ambiguity known to cause implementation errors. If one extra sentence prevents a repeated failed tool call or code change, it may reduce total tokens across the workflow.

Do not optimize only for the smallest `SKILL.md`, prompt, or template. Optimize end-to-end tokens per successfully completed and verified change.

## 9. Optimize the implementation graph for safe concurrency

When the target runtime can execute multiple tasks concurrently, load `parallelization-playbook.md`. Do not assume parallel execution is available merely because task plans contain several checkboxes.

- Classify each change as serial, parallel, or hybrid before rewriting its tasks.
- Give tasks stable IDs, bounded deliverables, real prerequisites, affected paths/resources, and verification criteria.
- Keep `tasks.md` as the OpenSpec progress checklist. Add task dependencies and file ownership in a compact, consistent format only if the target orchestrator can consume or agents can reliably follow it.
- Use an additional structured execution-plan artifact only when an identified scheduler reads it. It must not duplicate task descriptions or task completion status.
- Prefer one task owner per shared file, public interface, migration sequence, or generated output. A dependency edge is appropriate when one task must consume another's result; otherwise serialize only the conflicting resource or reassign ownership.
- Make parallel work hybrid by default for substantial changes: stabilize shared contracts first, execute independent implementation waves, then integrate and verify.
- Keep each worker's context focused on its task, relevant specs/design, owned paths, fixed interfaces, and test command.
- Don't over-parallelize small work. Measure wall-clock speedup, coordination/merge cost, retries, defects, and total tokens across all workers.

Use the exact distinctions and validation rules in `parallelization-playbook.md`; schema fields in OpenSpec do not become task-scheduler controls merely by adding similarly named YAML keys.
