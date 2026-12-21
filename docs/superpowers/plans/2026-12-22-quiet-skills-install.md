# Quiet Skills Install Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Silence the installer’s skills.sh step, force project scope, install all OpenSpec skills, and keep default agent selection.

**Architecture:** `run_skills_add` always appends `-p -y -q` and runs through `run_step` (gum spinner). Callers pass package-specific args (`--copy`, `--skill`). No `-a` / `-g` / `--all`.

**Tech Stack:** Bash (`install.sh`), Node test runner (`node --test`), skills.sh CLI via `npx skills`.

## Global Constraints

- Project scope only (`-p`); never `-g`.
- Always non-interactive for this step (`-y`); always quiet (`-q`).
- Do not pass `-a` or `--all` (default detected + universal agents).
- OpenSpec package: `--skill '*'`. ui-ux calls stay single-skill.
- Keep `--copy`.
- Canonical argv order: `npx skills add <source> [package flags] -p -y -q`.
- Spec: `docs/superpowers/specs/2026-12-22-quiet-skills-install-design.md`.

## File map

| File | Role |
| --- | --- |
| `install.sh` | `run_skills_add` / `install_skills` behavior |
| `tests/install.test.mjs` | Assert command-line flags in the fake `npx` log |
| `README.md` | Document quiet, project-scoped, all-OpenSpec-skills install |

---

### Task 1: Failing assertions for quiet skills flags

**Files:**
- Modify: `tests/install.test.mjs:193-195`
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: existing `fakeTools` npx stub that logs `npx %s` and creates skill stubs
- Produces: assertions that require package flags then `-p -y -q`

- [x] **Step 1: Update the three skills command assertions**

In `tests/install.test.mjs`, replace the three `assert.match(commands, /npx skills add …/)` lines inside the existing Nx workspace install test with:

```js
  assert.match(
    commands,
    /npx skills add Fission-AI\/OpenSpec --copy --skill \* -p -y -q/
  );
  assert.match(
    commands,
    /npx skills add https:\/\/github.com\/nextlevelbuilder\/ui-ux-pro-max-skill --skill design-system --copy -p -y -q/
  );
  assert.match(
    commands,
    /npx skills add https:\/\/github.com\/nextlevelbuilder\/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy -p -y -q/
  );
```

Keep the surrounding test unchanged (schema files, config merges, skill stub paths, gum / no create-nx assertions).

- [x] **Step 2: Run the test and confirm it fails on the new flag expectations**

Run: `node --test tests/install.test.mjs`

Expected: FAIL — current `install.sh` still logs lines without `--skill *` and without trailing `-p -y -q`.

- [ ] **Step 3: Commit (only if the user asked to commit)**

```bash
git add tests/install.test.mjs
git commit -m "$(cat <<'EOF'
test: expect quiet project-scoped skills install flags

EOF
)"
```

---

### Task 2: Quiet `run_skills_add` / `install_skills`

**Files:**
- Modify: `install.sh:299-320`
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: `run_step`, `have`, `SELECTED_SCHEMA`, `NX_SCHEMA`
- Produces: `run_skills_add title args...` that appends `-p -y -q` and runs under `run_step`; OpenSpec call includes `--skill '*'`

- [x] **Step 1: Replace `run_skills_add` and `install_skills`**

Replace both functions in `install.sh` with:

```bash
run_skills_add() {
  local title="$1"
  shift
  local skills_args=("$@" -p -y -q)
  run_step "${title}" npx "${skills_args[@]}"
}

install_skills() {
  have npx || die "npx is required to install OpenSpec skills from skills.sh"
  run_skills_add "Installing OpenSpec skills from skills.sh..." \
    skills add Fission-AI/OpenSpec --copy --skill '*'
  if [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]]; then
    run_skills_add "Installing design-system skill..." \
      skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy
    run_skills_add "Installing ui-ux-pro-max skill..." \
      skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy
  fi
}
```

Do **not** reintroduce TTY redirection into skills. Do **not** add `-a`, `-g`, or `--all`.

Resulting logged commands (fake `npx` joins `"$*"`):

```text
npx skills add Fission-AI/OpenSpec --copy --skill * -p -y -q
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy -p -y -q
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy -p -y -q
```

- [x] **Step 2: Run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS (all install tests green).

- [ ] **Step 3: Commit (only if the user asked to commit)**

```bash
git add install.sh tests/install.test.mjs
git commit -m "$(cat <<'EOF'
fix: quiet project-scoped skills install via skills.sh

EOF
)"
```

---

### Task 3: README

**Files:**
- Modify: `README.md` install step 5 and Manual path step 3
- Test: re-run `tests/install.test.mjs` (docs-only; should stay green)

**Interfaces:**
- Consumes: Task 2 behavior
- Produces: accurate install docs

- [x] **Step 1: Update install step 5**

Replace README step 5 with:

```markdown
5. Quietly runs `npx skills add Fission-AI/OpenSpec --copy --skill '*' -p -y -q` so all OpenSpec skills install into the project for the default (detected) agents. For `nx-clean-architecture`, also installs the `design-system` and `ui-ux-pro-max` skills the same way. Skills stay in the project; the step uses a spinner and suppresses skills.sh noise.
```

- [x] **Step 2: Align manual path skill commands**

Replace Manual path step 3 with:

```markdown
3. Install `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy -p -y -q` and `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy -p -y -q`.
```

- [x] **Step 3: Re-run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS

- [ ] **Step 4: Commit (only if the user asked to commit)**

```bash
git add README.md
git commit -m "$(cat <<'EOF'
docs: describe quiet project-scoped skills install

EOF
)"
```

---

## Spec coverage check

| Spec requirement | Task |
| --- | --- |
| `run_step` / spinner around skills | Task 2 |
| `-p -y -q --copy` always | Task 2 |
| No `-a` / `-g` / `--all` | Task 2 |
| OpenSpec `--skill '*'` | Task 2 |
| ui-ux single-skill calls | Task 2 |
| Test assertions for flags | Task 1 |
| README quiet / project / all OpenSpec | Task 3 |
