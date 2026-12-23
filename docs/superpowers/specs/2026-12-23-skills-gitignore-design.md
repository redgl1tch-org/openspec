# Gitignore installed skill paths in `install.sh`

## Goal

After a successful install, Git ignores the project skill copies that skills.sh wrote. Authored files outside those copies, including other content under `.claude/` or `.cursor/`, stay visible. `skills-lock.json` stays committable.

## Behavior

Every `npx skills add` from the installer passes `--gitignore` with the existing `-p -y -q` flags. skills.sh then creates or updates the `# skills:start` / `# skills:end` block in the consumer `.gitignore` with the installed skill paths (for example `/.agents/skills/openspec-propose`).

The installer does not keep its own list of agent directories and does not write `.gitignore` itself.

## Commands

```sh
npx skills add Fission-AI/OpenSpec --copy --skill '*' -p -y -q --gitignore
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy -p -y -q --gitignore
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy -p -y -q --gitignore
```

`run_skills_add` appends `-p -y -q --gitignore`.

## Tests and docs

- `tests/install.test.mjs` expects `--gitignore` on the logged skills commands.
- README install steps mention that installed skill paths are added to `.gitignore`.
- CHANGELOG records the installer change.

## Out of scope

- Ignoring whole agent roots such as `.agents/` or `.claude/`
- Ignoring `skills-lock.json`
- Changing agent detection or install scope
