copy_engineer_skills() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  local source="${SCHEMA_ROOT}/packages/nx-clean-architecture/skills"
  local name
  [[ -d "${source}" ]] || die "Missing skills directory in the schema source"
  mkdir -p .agents/skills
  for name in frontend-engineer backend-engineer workspace-engineer art-director; do
    [[ -f "${source}/${name}/SKILL.md" ]] || die "Missing skill ${name}"
    rm -rf ".agents/skills/${name}"
    cp -R "${source}/${name}" ".agents/skills/${name}"
  done
}

