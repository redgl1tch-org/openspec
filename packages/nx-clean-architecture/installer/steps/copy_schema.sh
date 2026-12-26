copy_schema() {
  local source="${SCHEMA_ROOT}/openspec/schemas/${SELECTED_SCHEMA}"
  local target="openspec/schemas/${SELECTED_SCHEMA}"
  local packaged_schema=0
  if [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" && -d "${SCHEMA_ROOT}/packages/nx-clean-architecture/schema" ]]; then
    source="${SCHEMA_ROOT}/packages/nx-clean-architecture/schema"
    packaged_schema=1
  fi
  mkdir -p openspec/schemas
  if [[ -d "${target}" ]]; then
    confirm "Schema ${SELECTED_SCHEMA} already exists. Replace it?" || die "Schema replacement cancelled"
    rm -rf "${target}"
  fi
  run_step "Installing schema ${SELECTED_SCHEMA}..." cp -R "${source}" "${target}"
  if [[ "${packaged_schema}" -eq 1 ]]; then
    rm -rf "${target}/tests" "${target}/vitest.config.ts" "${target}/preset.yaml"
  fi
}

