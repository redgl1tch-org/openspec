# NEXUS agentic e2e

This opt-in local workflow exercises the installer, OpenSpec schema, artifact planning, and the installed `openspec-apply-change` skill against the full NEXUS product definition in `fixtures/nexus-product.md`.

It is intentionally **not** part of `pnpm test`: it creates a real Nx workspace, downloads installer-managed skills and dependencies, calls an OpenCode model, and may take a long time.

## Run

```sh
pnpm e2e:nexus
```

Requirements:

- Node.js 22, pnpm, `pnpx`, `openspec` 2.4.2, `opencode`, and `gh`.
- OpenCode authenticated with a model that can edit files and run shell commands.
- `gh auth login` completed; the schema requires a real human GitHub login in approval artifacts.
- Network access for Nx workspace creation, installer skills, and package installs.

The runner starts `opencode run --auto` so the model can execute the approved tasks without per-command prompts. This is not an OS sandbox: the workspace is isolated, but an agent command could still access files outside it. Run only with a trusted model/provider and inspect the generated plan before typing `APPROVE`.

Optional configuration:

```sh
NEXUS_E2E_MODEL=provider/model pnpm e2e:nexus
NEXUS_E2E_TIMEOUT_MS=10800000 pnpm e2e:nexus
```

The runner creates a fresh `nexus` workspace under `e2e/.artifacts/<run-id>/installer/`, then:

1. Runs the package installer with `nx-clean-architecture`.
2. Uses OpenSpec and an OpenCode planning session to generate `proposal.md` and `impact.md`.
3. Displays those artifacts and requires the human to type `APPROVE`; the runner resolves the approver using `gh api user --jq .login`.
4. Generates the remaining required artifacts, displays the design/verification/tasks, and requests a second explicit approval.
5. Validates the approval files and task graph, then invokes the installed `openspec-apply-change` skill for every task.
6. Writes `REPORT.md` with task status, captured failures, and skill-correction recommendations. Raw installer/planning/apply output is kept in separate log files.

The runner never creates approvals without an explicit terminal confirmation, never treats an agent-authored approval as consent, and does not modify the installed skill. If planning is blocked or application stops early, the partial workspace, logs, and report remain available under that run's `.artifacts` directory.
