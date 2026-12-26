commit_workspace() {
  if ! have git; then
    return 0
  fi
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    return 0
  fi
  git add -A
  if git diff --cached --quiet; then
    return 0
  fi
  git commit -m "chore: install openspec" >/dev/null 2>&1 || true
}
