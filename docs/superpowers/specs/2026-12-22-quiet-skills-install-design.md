# Quiet skills install in `install.sh`

## Goal

Make the installer’s skills.sh step quiet and non-interactive, while keeping project-scoped installs and the CLI’s default agent selection.

## Behavior

`install_skills` wraps each `npx skills add` in `run_step` (gum spinner when a TTY + gum are available; otherwise a single log line). Informational skills.sh output is suppressed. Failures still surface through `gum spin --show-error` or the command’s own exit status.

## Flags (always)

| Flag | Purpose |
| --- | --- |
| `-p` | Project scope (never global) |
| `-y` | Skip prompts |
| `-q` | Suppress informational output |
| `--copy` | Copy into agent skill dirs (unchanged) |

Do **not** pass `-g`, `-a`, or `--all`. Omitting `-a` keeps skills.sh default agents (detected + universal). `--all` would also force `--agent '*'`.

## Commands

```sh
npx skills add Fission-AI/OpenSpec -p -y -q --copy --skill '*'
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system -p -y -q --copy
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max -p -y -q --copy
```

OpenSpec uses `--skill '*'` so every skill in that package installs without a selection prompt. The ui-ux calls stay single-skill. `-y` alone would also select all OpenSpec skills today; `--skill '*'` makes that intent explicit.

`run_skills_add` always appends `-p -y -q` (and keeps any `--skill` / `--copy` from the caller). Interactive TTY piping into skills is no longer needed for this step.

## Tests and docs

- Update `tests/install.test.mjs` command-log assertions to expect `-p`, `-y`, `-q`, and OpenSpec `--skill '*'`.
- README: note that skills install is quiet, project-scoped, uses default agents, and installs all OpenSpec skills.

## Out of scope

- Changing which agents are detected
- Global installs
- Installing ui-ux skills for non-`nx-clean-architecture` schemas
- Replacing skills.sh with a custom downloader
