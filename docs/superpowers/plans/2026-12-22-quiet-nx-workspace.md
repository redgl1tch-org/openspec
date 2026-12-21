# Quiet Nx Workspace Creation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ask only for the Nx workspace name via gum/TTY/`OPENSPEC_NX_NAME`, then create the workspace non-interactively with fixed Minimal-equivalent flags under a spinner.

**Architecture:** New `prompt_nx_workspace_name` feeds `ensure_nx_workspace`, which runs `pnpx create-nx-workspace@latest` with fixed flags through `run_step` and `cd`s into the known name.

**Tech Stack:** Bash (`install.sh`), gum, `pnpx create-nx-workspace@latest`, Node test runner.

## Global Constraints

- Name is required; no default.
- Non-interactive: `OPENSPEC_NX_NAME` or die.
- Flags: `--preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false`.
- Do not pipe TTY into create-nx-workspace.
- Spec: `docs/superpowers/specs/2026-12-22-quiet-nx-workspace-design.md`.

## File map

| File | Role |
| --- | --- |
| `install.sh` | Name prompt + quiet create |
| `tests/install.test.mjs` | Stub, env, assertions |
| `README.md` | Document prompt and `OPENSPEC_NX_NAME` |

---

### Task 1: Failing tests for quiet Nx create

**Files:**
- Modify: `tests/install.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: `fakeTools` pnpx stub, `installEnv`
- Produces: stub that mkdir's the workspace name from argv; create tests pass `OPENSPEC_NX_NAME=created-workspace`; assertions for full flag set; new missing-name failure test

- [x] **Step 1: Update the pnpx stub to honor the workspace name argument**

Replace the `pnpx` stub body inside `fakeTools` with:

```bash
#!/usr/bin/env bash
set -euo pipefail
printf 'pnpx %s\n' "$*" >> "${log}"
if [[ "${1:-}" == "create-nx-workspace@latest" ]]; then
  name="${2:-}"
  [[ -n "${name}" ]] || { echo "missing workspace name" >&2; exit 1; }
  mkdir -p "${name}"
  printf '{}\n' > "${name}/nx.json"
  printf '{"name":"%s","nx":{}}\n' "${name}" > "${name}/package.json"
  exit 0
fi
echo "unexpected pnpx invocation: $*" >&2
exit 1
```

(In the JS template string, keep the same escaping style as the existing stub: `\\n`, `\"`, `\${...}`.)

- [x] **Step 2: Pass `OPENSPEC_NX_NAME` in create-path tests and tighten command assertions**

In both tests that expect `create-nx-workspace` (`creates an Nx workspace when the current directory is not Nx` and `creates and enters a new Nx workspace even when sibling Nx workspaces already exist`), change `installEnv` calls to include `OPENSPEC_NX_NAME: 'created-workspace'`.

Replace the loose `/pnpx create-nx-workspace@latest/` assertions in those tests with:

```js
  assert.match(
    readFileSync(log, 'utf8'),
    /pnpx create-nx-workspace@latest created-workspace --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false/
  );
```

- [x] **Step 3: Add a failing test for missing name**

Add:

```js
test('non-interactive nx create fails without OPENSPEC_NX_NAME', t => {
  const root = tempDir(t, 'openspec-install-noname-');
  const { bin, log } = fakeTools(t);
  const result = runInstall(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}\n${result.stdout}`, /OPENSPEC_NX_NAME/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /create-nx-workspace/);
});
```

- [x] **Step 4: Run tests — expect failures**

Run: `node --test tests/install.test.mjs`

Expected: FAIL — current installer still calls bare `create-nx-workspace@latest` (no name/flags) and create tests without the new env may still “pass” until Step 2’s assertions fail; the missing-name test fails because create still runs.

- [ ] **Step 5: Commit (only if the user asked to commit)**

```bash
git add tests/install.test.mjs
git commit -m "$(cat <<'EOF'
test: expect quiet named create-nx-workspace flags

EOF
)"
```

---

### Task 2: Implement quiet named Nx create

**Files:**
- Modify: `install.sh` (`prompt` area + `ensure_nx_workspace` / `enter_created_workspace`)
- Test: `tests/install.test.mjs`

**Interfaces:**
- Produces: `prompt_nx_workspace_name` → stdout name; `ensure_nx_workspace` uses it

- [x] **Step 1: Add `prompt_nx_workspace_name` after `confirm`**

```bash
prompt_nx_workspace_name() {
  local name=""
  if [[ "${OPENSPEC_YES:-}" == "1" || -z "${TTY_IN}" ]]; then
    name="${OPENSPEC_NX_NAME:-}"
    [[ -n "${name}" ]] || die "Set OPENSPEC_NX_NAME to the Nx workspace name to create"
  elif use_gum_ui; then
    name="$(gum input --placeholder 'my-workspace' --header 'Nx workspace name')"
  else
    name="$(prompt 'Nx workspace name: ')"
  fi
  name="${name#"${name%%[![:space:]]*}"}"
  name="${name%"${name##*[![:space:]]}"}"
  [[ -n "${name}" ]] || die "Nx workspace name is required"
  printf '%s' "${name}"
}
```

- [x] **Step 2: Replace `ensure_nx_workspace`**

```bash
ensure_nx_workspace() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  if is_nx_workspace; then
    return 0
  fi

  have pnpx || die "pnpx is required to create an Nx workspace"
  local name existing_nx
  name="$(prompt_nx_workspace_name)"
  [[ ! -e "${name}" ]] || die "Path '${name}' already exists"
  existing_nx="$(list_nx_children)"
  run_step "Creating Nx workspace ${name}..." \
    pnpx create-nx-workspace@latest "${name}" \
      --preset=apps \
      --pm=pnpm \
      --nxCloud=skip \
      --analytics=false \
      --interactive=false
  if [[ -d "${name}" ]]; then
    cd "${name}"
    log "Continuing in Nx workspace: $(pwd)"
  else
    enter_created_workspace "${existing_nx}"
  fi
  is_nx_workspace || die "Nx workspace was not created"
}
```

- [x] **Step 3: Run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS (all install tests green).

- [ ] **Step 4: Commit (only if the user asked to commit)**

```bash
git add install.sh tests/install.test.mjs
git commit -m "$(cat <<'EOF'
fix: quiet non-interactive Nx workspace create by name

EOF
)"
```

---

### Task 3: README

**Files:**
- Modify: `README.md` install step 3 and non-interactive overrides line
- Test: `node --test tests/install.test.mjs` (docs-only)

- [x] **Step 1: Update install step 3**

Replace step 3 with:

```markdown
3. If the schema is `nx-clean-architecture` and the current directory is not an Nx workspace, asks for a required workspace name (gum, or `OPENSPEC_NX_NAME` when non-interactive), then runs `pnpx create-nx-workspace@latest <name> --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false` under a spinner and continues in the created workspace.
```

- [x] **Step 2: Document the env override**

Replace the non-interactive overrides line with:

```markdown
Non-interactive overrides: `OPENSPEC_SCHEMA`, `OPENSPEC_SCHEMAS_REF`, `OPENSPEC_YES=1`, `OPENSPEC_NX_NAME` (required when creating an Nx workspace without a TTY prompt).
```

- [x] **Step 3: Re-run tests**

Run: `node --test tests/install.test.mjs`

Expected: PASS

- [ ] **Step 4: Commit (only if the user asked to commit)**

```bash
git add README.md
git commit -m "$(cat <<'EOF'
docs: document quiet Nx workspace name and create flags

EOF
)"
```

---

## Spec coverage check

| Spec requirement | Task |
| --- | --- |
| Required name (gum / prompt / `OPENSPEC_NX_NAME`) | Task 2 |
| Fixed create flags + no TTY pipe | Task 2 |
| `run_step` spinner | Task 2 |
| Prefer `cd` to known name | Task 2 |
| Test stub + flags + missing name | Task 1 |
| README | Task 3 |
