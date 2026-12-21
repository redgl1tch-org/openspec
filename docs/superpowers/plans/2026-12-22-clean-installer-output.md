# Clean Installer Output Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make a successful `install.sh` run show only gum prompts, spinners, and one completion summary.

**Architecture:** Stop printing leftover CLI stdout. Capture schema check output and reprint it only on failure. Format the final summary with aligned labels. Leave install behavior unchanged.

**Tech Stack:** Bash (`install.sh`), gum, Node test runner (`node --test`), real `openspec` on `PATH` in installer tests.

## Global Constraints

- English installer copy.
- Hide success stdout; keep error output.
- Still run `openspec schema which` and `openspec schema validate`.
- Spec: `docs/superpowers/specs/2026-12-22-clean-installer-output-design.md`.

## File map

| File | Role |
| --- | --- |
| `tests/install.test.mjs` | Assert clean success stdout |
| `install.sh` | Silence leaks, validate quietly, restyle summary |
| `README.md` | Optional gum spinner / single summary note |

---

### Task 1: Failing assertions for clean success output

**Files:**
- Modify: `tests/install.test.mjs` (the existing Nx workspace install test, after `assert.match(result.stdout, /nx-clean-architecture/)`)
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: `runInstall` stdout/stderr
- Produces: assertions that successful stdout has the summary and lacks experimental notes / continuing-workspace logs

- [ ] **Step 1: Add clean-output assertions to the existing Nx install test**

In `tests/install.test.mjs`, after:

```js
  assert.match(result.stdout, /nx-clean-architecture/);
```

add:

```js
  assert.match(result.stdout, /OpenSpec install complete/);
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
```

Also add the same three `doesNotMatch` checks to the create-workspace test, after `assert.equal(result.status, 0, ...)`:

```js
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
```

- [ ] **Step 2: Run tests and confirm they fail**

Run: `node --test tests/install.test.mjs`

Expected: FAIL — current success stdout still contains `Schema commands are experimental` and a bare version line such as `2.4.2`. The create-workspace path also prints `Continuing in Nx workspace`.

- [ ] **Step 3: Commit (only if the user asked to commit)**

```bash
git add tests/install.test.mjs
git commit -m "$(cat <<'EOF'
test: expect clean installer success output

EOF
)"
```

---

### Task 2: Silence leaks and restyle the summary

**Files:**
- Modify: `install.sh` (`install_openspec_cli`, `enter_created_workspace`, `ensure_nx_workspace`, `verify_install`)
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: `run_step`, `SELECTED_SCHEMA`, `openspec`
- Produces: quiet CLI version read, quiet schema checks, aligned gum/plain summary

- [ ] **Step 1: Stop printing the CLI version after install**

In `install_openspec_cli`, delete this line:

```bash
  openspec --version
```

Keep `have openspec || die "openspec is not on PATH after installation"`.

- [ ] **Step 2: Remove the continuing-workspace logs**

In `enter_created_workspace`, replace:

```bash
    cd "${matches[0]}"
    log "Continuing in Nx workspace: $(pwd)"
    return
```

with:

```bash
    cd "${matches[0]}"
    return
```

In `ensure_nx_workspace`, replace:

```bash
  if [[ -d "${name}" ]]; then
    cd "${name}"
    log "Continuing in Nx workspace: $(pwd)"
  else
    enter_created_workspace "${existing_nx}"
  fi
```

with:

```bash
  if [[ -d "${name}" ]]; then
    cd "${name}"
  else
    enter_created_workspace "${existing_nx}"
  fi
```

- [ ] **Step 3: Validate quietly and print one summary**

`run_step` launches an external command, so a Bash function such as `run_captured` is not visible to `gum spin` or a child `bash -c`. Keep validation in the installer process.

Add this helper above `verify_install`:

```bash
run_captured() {
  local output status
  set +e
  output="$("$@" 2>&1)"
  status=$?
  set -e
  if [[ "${status}" -ne 0 ]]; then
    printf '%s\n' "${output}" >&2
    return "${status}"
  fi
}

validate_installed_schema() {
  if use_gum_ui; then
    log "Validating schema ${SELECTED_SCHEMA}..."
  fi
  run_captured openspec schema which "${SELECTED_SCHEMA}"
  run_captured openspec schema validate "${SELECTED_SCHEMA}"
}
```

Replace `verify_install` with:

```bash
verify_install() {
  validate_installed_schema
  local version summary
  version="$(openspec --version 2>/dev/null | awk 'NF { print; exit }')"
  summary="$(cat <<EOF
OpenSpec install complete

CLI      ${version}
Schema   ${SELECTED_SCHEMA}
Root     $(pwd)

Next     openspec new change <name>
EOF
)"
  if use_gum; then
    gum style --border rounded --padding "1 2" "${summary}"
  else
    printf '\n%s\n' "${summary}"
  fi
}
```

Do not print `which` / `validate` success text. On failure, `run_captured` reprints the captured output to stderr and the installer exits because of `set -e`.

- [ ] **Step 4: Run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS (all install tests green). Successful stdout contains `OpenSpec install complete` and the schema name, and does not contain `Schema commands are experimental`, `Continuing in Nx workspace`, or a standalone version line.

- [ ] **Step 5: Commit (only if the user asked to commit)**

```bash
git add install.sh tests/install.test.mjs
git commit -m "$(cat <<'EOF'
fix: quiet installer success output

EOF
)"
```

---

### Task 3: README note

**Files:**
- Modify: `README.md` (the sentence that already mentions Gum)
- Test: `node --test tests/install.test.mjs`

- [ ] **Step 1: Note the quieter UI**

Replace:

```markdown
The installer uses [Gum](https://github.com/charmbracelet/gum) for prompts and status. If `gum` is missing, it installs the latest release into `~/.local/bin`.
```

with:

```markdown
The installer uses [Gum](https://github.com/charmbracelet/gum) for prompts, spinners, and a single completion summary. If `gum` is missing, it installs the latest release into `~/.local/bin`.
```

- [ ] **Step 2: Re-run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS

- [ ] **Step 3: Commit (only if the user asked to commit)**

```bash
git add README.md
git commit -m "$(cat <<'EOF'
docs: describe quieter gum installer output

EOF
)"
```

---

## Spec coverage check

| Spec requirement | Task |
| --- | --- |
| No bare `openspec --version` | Task 2 |
| No `Continuing in Nx workspace` log | Task 2 |
| Quiet `schema which` / `validate`, fail with output | Task 2 |
| Aligned English summary | Task 2 |
| Tests forbid experimental notes and continuing log | Task 1 |
| README spinner/summary note | Task 3 |
