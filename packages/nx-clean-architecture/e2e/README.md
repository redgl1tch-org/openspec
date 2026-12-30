# NEXUS agentic e2e

This opt-in local workflow exercises the installer, OpenSpec schema, committed NEXUS OpenSpec artifacts in `fixtures/nexus-project-management/`, and the installed `openspec-apply-change` skill.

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

The runner starts `opencode run --auto` so the model can execute the approved tasks without per-command prompts. This is not an OS sandbox: the workspace is isolated, but an agent command could still access files outside it. Run only with a trusted model/provider and inspect the committed plan before typing `APPROVE`.

Optional configuration:

```sh
NEXUS_E2E_MODEL=provider/model pnpm e2e:nexus
NEXUS_E2E_TIMEOUT_MS=10800000 pnpm e2e:nexus
```

The runner creates a fresh `nexus` workspace under `e2e/.artifacts/<run-id>/installer/`, then:

1. Runs the package installer with `nx-clean-architecture`.
2. Creates the named OpenSpec change and copies the committed artifacts into it; it does not regenerate proposal, impact, specs, design, verification, or tasks.
3. Verifies the committed scope approval and artifact integrity.
4. Displays design, verification, and tasks and requires the human to type `APPROVE` for the implementation plan; the runner resolves the approver using `gh api user --jq .login`.
5. Validates the approval files and task graph, then invokes the installed `openspec-apply-change` skill for every task.
6. Writes `REPORT.md` with task status, captured failures, and skill-correction recommendations. Installer, fixture-copy, validation, GitHub identity, and apply output is preserved in the run directory; approval prompts and confirmations are handled interactively.

The scope approval is a committed, integrity-checked fixture decision. The runner never creates implementation approval without an explicit terminal confirmation, never treats an agent-authored approval as consent, and does not modify the installed skill. If fixture validation or application stops early, the partial workspace, logs, and report remain available under that run's `.artifacts` directory.
