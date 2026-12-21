# Clean installer output in `install.sh`

## Goal

Make a successful `install.sh` run look like gum prompts, spinners, and one final summary. Hide leftover CLI dumps: bare `openspec --version`, `INFO Continuing in Nx workspace…`, and OpenSpec experimental notes from `schema which` / `schema validate`.

## Success path

With a TTY and gum:

- Long-running work uses `run_step` (spinner; `--show-error` on failure).
- Success stdout from OpenSpec, Nx, skills, and schema checks is not printed.
- Interactive gum prompts stay (schema choice, Nx workspace name, schema replace confirm).

Without gum or TTY: same checks, short plain-text step titles and a plain summary. No gum chrome required.

## Silence these sources

| Current leak | Change |
| --- | --- |
| `openspec --version` after CLI install | Do not print. Version is read later for the summary. |
| `log "Continuing in Nx workspace: …"` | Remove. Spinner / `cd` is enough. |
| `openspec schema which` human output | Run under `run_step`; discard success stdout. Keep non-zero exit. |
| `openspec schema validate` notes + checkmark | Same. Summary is the only success close. |

On failure, the failing command’s error output and installer `die` messages still appear.

## Final summary

English copy, aligned with the rest of `install.sh`:

```text
OpenSpec install complete

CLI      <openspec --version>
Schema   <name>
Root     <pwd>

Next     openspec new change <name>
```

With gum: `gum style` rounded border and padding. Without gum: the same lines, no box.

## Tests

Installer tests currently use the real `openspec` on `PATH`. After this change, a successful run’s stdout must not contain `Schema commands are experimental` or `Continuing in Nx workspace`. The summary still includes the schema name. Validation still runs; a failed validate still fails the installer.

## Docs

README can stay focused on steps. Optional one-liner: the installer uses gum spinners and prints a single completion summary.

## Out of scope

- Translating installer copy to Spanish
- Replacing gum with another TUI
- Changing what the installer installs
- Hiding error output
