# Quiet non-interactive Nx workspace creation in `install.sh`

## Goal

When `nx-clean-architecture` needs a new Nx workspace, stop the interactive `create-nx-workspace` wizard. Gum (or a TTY prompt) asks only for the workspace name; the create command runs non-interactively with fixed Minimal-equivalent flags under a spinner.

## Name (required)

| Mode | Source |
| --- | --- |
| Interactive (TTY + gum UI available) | `gum input` for the workspace name |
| Interactive fallback (TTY, no gum UI) | existing `prompt` helper |
| Non-interactive (`OPENSPEC_YES=1` or no TTY) | `OPENSPEC_NX_NAME` |

Empty names are rejected. Missing `OPENSPEC_NX_NAME` in non-interactive mode is a hard error. No default name.

## Create command

```sh
pnpx create-nx-workspace@latest <name> \
  --preset=apps \
  --pm=pnpm \
  --nxCloud=skip \
  --analytics=false \
  --interactive=false
```

| Flag | Maps to user choice |
| --- | --- |
| `--preset=apps` | Starter Minimal (empty monorepo without projects) |
| `--nxCloud=skip` | Skip Nx Cloud / CI speed-up |
| `--analytics=false` | Do not share usage data |
| `--pm=pnpm` | Schema and acceptance baseline |
| `--interactive=false` | No Nx prompts |

Do not pipe `/dev/tty` into `create-nx-workspace`. Run under `run_step` so gum shows a spinner and hides package-manager noise; failures still surface via `--show-error`.

## After create

`cd` into `<name>` when create succeeds (name is known). Keep a safety check that the directory is an Nx workspace. Prefer the known name over scanning sibling folders; sibling detection remains only as a fallback if needed for tests or unexpected layouts.

## Tests

- Non-interactive create path must set `OPENSPEC_NX_NAME` (e.g. `created-workspace`) so existing create tests keep working.
- Assert the logged `pnpx` command includes `<name>`, `--preset=apps`, `--pm=pnpm`, `--nxCloud=skip`, `--analytics=false`, and `--interactive=false`.
- New test: without `OPENSPEC_NX_NAME` in non-interactive mode, installer fails before create.
- Fake `pnpx` stub creates the directory named by the first positional arg (or continues creating `created-workspace` if tests keep that name via env).

## Docs

README install step for Nx: gum asks for the name; create is non-interactive with the flags above; document `OPENSPEC_NX_NAME` next to other non-interactive overrides.

## Out of scope

- Pinning `create-nx-workspace` to a version other than `@latest`
- Choosing other presets or package managers
- Changing schema acceptance fixtures that already use `--preset=apps`
