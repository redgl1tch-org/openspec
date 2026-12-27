# Parallelization playbook

Use this reference when the target workflow will be executed by multiple agents, parallel tool sessions, workers, or an external orchestrator. The objective is **safe useful concurrency**, not the highest possible worker count.

## 1. Separate OpenSpec planning from task scheduling

OpenSpec has two different concepts that must not be conflated:

1. **Artifact dependencies:** `artifacts[].requires` forms the planning DAG. It controls when proposal/spec/design/tasks artifacts become ready. Independent artifacts may be ready at the same time, but this does not launch agents concurrently.
2. **Implementation task dependencies:** dependencies between checkbox tasks are not a native task scheduler in `schema.yaml`. OpenSpec's apply tracking reads Markdown checkbox progress; it does not dispatch tasks to workers, isolate code edits, or resolve write conflicts.

Never claim that a custom schema alone enables parallel implementation. The schema can produce a parallelization-ready plan; an agent runtime/orchestrator must schedule it.

### Artifact-level parallel readiness

The artifact DAG can expose independent planning outputs. Remove only false prerequisites: an artifact should depend on another when it genuinely consumes its result. If the planning runtime can delegate artifact drafting to separate sessions, independent ready artifacts (for example specs and design after proposal) may be drafted concurrently. OpenSpec itself still returns/readies artifacts according to its workflow and does not launch those sessions. Keep one coordinator responsible for reconciling shared assumptions and finalizing downstream tasks.

## 2. Discover the execution environment first

Before designing task metadata, identify:

- Agent runtime and orchestration mechanism (native subagents, task tool, workflow engine, CI, custom dispatcher, or manual sessions).
- Whether workers share one filesystem/worktree or receive isolated worktrees/branches.
- Whether the orchestrator can consume structured JSON/YAML or only Markdown.
- How workers receive task-specific context and report completion.
- Maximum safe concurrency, tool quotas, model rate limits, and shared services.
- How changes are integrated, reviewed, and rolled back.

If no orchestrator is available, optimize the plan for clear manual delegation and state that execution remains serial/manual. Do not add machine-readable artifacts that nothing consumes.

## 3. Classify the change before parallelizing

Choose one execution mode:

- **Serial:** small, tightly coupled, exploratory, or sequential changes. Avoid the overhead of parallel workers.
- **Parallel:** several independent work packages with low overlap and clear interfaces.
- **Hybrid:** a sequential contract/design phase, parallel implementation waves, then a sequential integration/review phase. This is the default for substantial cross-cutting work.

Estimate whether parallelism can beat its coordination cost. Do not split a task merely to increase task or agent count. A worker should own a coherent deliverable that is independently testable and large enough to justify setup/context/merge overhead.

## 4. Build a task dependency DAG

For every implementation task, capture enough information to schedule it:

- Stable task ID (for example `T01`), unique within the change.
- Deliverable and completion condition.
- `depends_on`: task IDs that must complete first; use an empty list for roots.
- `reads`: important inputs/contracts it consumes.
- `writes`: files or resources it may modify.
- `exclusive_resources`: shared resources that cannot be used concurrently (for example one staging database, generated client, or deployment target).
- Verification command/check and expected evidence.
- Optional owner/role and estimate only if the orchestrator uses them.

Dependencies must reflect real data, API, interface, migration, or sequencing requirements—not just the order in which tasks appear in Markdown. The graph must be acyclic; every referenced task ID must exist.

Schedule the graph in topological waves: a task is eligible only after all dependencies complete. Within each wave, run only a mutually compatible subset. Respect the orchestrator's concurrency limit and resource locks. Keep a task-to-agent assignment stable during a run unless reassignment is necessary.

## 5. Detect conflicts, not just explicit dependencies

Two tasks with no dependency edge may still be unsafe to run together. Compare their read/write sets and shared-resource constraints.

Treat these as likely conflict signals:

- Both tasks write the same file or generated output.
- Both modify package manifests, lockfiles, root configuration, routing tables, public exports, central DI registries, or shared test fixtures.
- One task changes an API/type/schema while another consumes it before the contract is stable.
- Several tasks modify the same database migration sequence or generated code.
- Tests require the same mutable database, port, emulator, browser profile, or shared server state.
- Two tasks change the same spec, tasks file, or OpenSpec store checkout/branch.

Use these mitigations, in order:

1. Refactor the plan so one task owns the shared file/contract.
2. Add a dependency edge when one deliverable genuinely depends on another.
3. Split ownership by bounded modules/files only when interfaces are clear.
4. Serialize a conflicting resource with an explicit lock/queue.
5. Use isolated worktrees/branches and merge after each wave.

Do not infer safety solely from different filenames: shared APIs, generated outputs, runtime state, and architectural contracts can still collide.

## 6. Keep the task graph compatible with OpenSpec

The normal apply progress source should remain a Markdown checklist with checkbox items if `apply.tracks` is used. Use stable IDs in the task text so progress can be correlated with an orchestrator:

```markdown
# Tasks

## Wave 1
- [ ] T01 Add the user repository.
  Depends on: none
  Writes: `src/users/repository.ts`
  Verify: `npm test -- users/repository`

- [ ] T02 Add the login view.
  Depends on: none
  Writes: `src/auth/login.tsx`
  Verify: `npm test -- auth/login`

## Wave 2
- [ ] T03 Connect authentication to the repository.
  Depends on: T01
  Writes: `src/auth/service.ts`
  Verify: `npm test -- auth/service`
```

This is a documentation convention for agents/orchestrators, not native task-DAG parsing by OpenSpec. Check that the installed OpenSpec version still recognizes the checkbox format and that `apply.tracks` exactly matches the task artifact's `generates` value.

### Optional structured sidecar

Only add a machine-readable sidecar (for example `execution-plan.yaml`) when a known orchestrator actually consumes it. Keep Markdown task IDs/status as the progress source of truth and keep the sidecar limited to scheduling metadata; do not duplicate task descriptions or maintain a second checkbox status.

Example sidecar contract (illustrative; not an OpenSpec-native field):

```yaml
version: 1
tasks:
  - id: T01
    depends_on: []
    reads: ["src/users/types.ts"]
    writes: ["src/users/repository.ts"]
    exclusive_resources: []
  - id: T02
    depends_on: []
    reads: ["src/auth/contracts.ts"]
    writes: ["src/auth/login.tsx"]
    exclusive_resources: []
  - id: T03
    depends_on: [T01]
    reads: ["src/users/repository.ts"]
    writes: ["src/auth/service.ts"]
    exclusive_resources: []
```

If represented as a separate OpenSpec artifact, give it a real artifact ID/template/output path and explicit `requires`/`apply.requires` semantics supported by the installed version. Keep `apply.tracks` pointed at the Markdown task file, not the sidecar. Do not add an `execution-plan` artifact to every schema by default: it increases planning cost and is useless without a consumer.

## 7. Design worker boundaries and handoffs

A good task handoff should tell a worker:

- its task ID and acceptance criteria;
- the minimal relevant spec/design sections and source paths;
- files/resources it owns and must not modify;
- contracts it must treat as fixed;
- allowed commands and required tests;
- how to report changed files, test evidence, blockers, and follow-up work.

Give each worker only its task slice plus shared invariants and interfaces. Do not send every worker the entire proposal, every spec, all references, and the full task list when the runtime can provide a focused handoff. Keep a coordinator responsible for cross-task contracts and integration.

Avoid concurrent edits to the same `tasks.md`, proposal, spec, or design file. Prefer workers that return code changes/evidence while a single coordinator owns OpenSpec progress updates, unless the runtime provides safe isolated planning-store checkouts and a reliable merge procedure.

## 8. Isolate workspaces and understand OpenSpec stores

Parallel code editing generally needs separate Git worktrees/branches or equivalent isolated workspaces. A shared working tree is not safe merely because tasks have different IDs.

For OpenSpec v2.4.0 and later, dedicated store checkouts can isolate the **OpenSpec store checkout** per Git worktree/clone:

```yaml
# openspec/config.yaml — only for a configured OpenSpec store
store:
  id: team-plans
  checkout: dedicated
```

Check the installed CLI version and store configuration before recommending this. Shared store checkout remains the default. Dedicated store checkouts prevent parallel sessions from writing to the same planning-store checkout; they do **not** create code worktrees, schedule implementation tasks, prevent source-code merge conflicts, or coordinate agents. The store branches and code branches are distinct and still require explicit commit/pull/merge management.

Do not introduce a store or change store topology just to parallelize a small change. For repo-local OpenSpec data, inspect how each code worktree sees `openspec/` and ensure workers do not overwrite the same shared checkout or branch.

## 9. Integration is a first-class phase

After a parallel wave:

1. Collect each worker's changed-file list, test evidence, and blockers.
2. Integrate changes in a controlled order; resolve contract/interface changes before dependent work.
3. Re-run affected focused tests, then cross-package/integration tests.
4. Run the full acceptance checks against the combined result.
5. Review for duplicated work, inconsistent assumptions, broken interfaces, and generated-file drift.
6. Mark OpenSpec tasks complete only after the combined change meets their verification criteria.

A worker's local tests passing is not proof that the integrated change passes. Keep integration and review in the critical path.

## 10. Measure parallel efficiency

Record, where data is available:

- estimated serial critical path and observed wall-clock duration;
- planned and realized concurrency (peak and average active workers);
- task wait time and dependency-blocked time;
- time spent coordinating, merging, and resolving conflicts;
- merge/rebase conflicts, duplicate work, retries, and failed tests;
- total tokens across coordinator and workers, including duplicated context;
- verified completion rate and defects after integration.

Useful calculations:

- `speedup = serial_baseline_wall_time / parallel_wall_time`
- `parallel_efficiency = speedup / average_or_configured_worker_count` (state which denominator is used)
- `total_cost = coordinator_cost + sum(worker_costs) + integration/rework_cost`

Do not compare different tasks or environments. A higher worker count is not evidence of better parallelism. Optimize for verified delivery time and total cost, not peak concurrency.

## 11. Parallelization acceptance criteria

A parallel-ready schema/workflow should satisfy all applicable points:

- The environment and actual orchestrator are identified, or the workflow explicitly remains manual.
- The plan distinguishes serial, parallel, and hybrid changes.
- Tasks have stable IDs, clear deliverables, verification, and real prerequisites.
- The task DAG is acyclic and references valid task IDs.
- Conflicting write sets/shared resources are detected and handled.
- Independent task waves are explicit or deterministically derivable.
- Worker handoffs contain only necessary context and ownership boundaries.
- Code workspace isolation and OpenSpec store isolation are not conflated.
- Progress remains compatible with OpenSpec Markdown task tracking.
- Integration, cross-task validation, and review are specified.
- Any structured sidecar has a known consumer and a validation path.
