select_schema() {
  local schemas=()
  local schema
  while IFS= read -r schema; do
    schemas+=("${schema}")
  done < <(list_schemas)

  if [[ -n "${OPENSPEC_SCHEMA:-}" ]]; then
    SELECTED_SCHEMA="${OPENSPEC_SCHEMA}"
  elif [[ -z "${TTY_IN}" ]]; then
    die "Set OPENSPEC_SCHEMA to the custom schema to install. Available: ${schemas[*]}"
  elif use_gum_ui; then
    SELECTED_SCHEMA="$(printf '%s\n' ${schemas[@]+"${schemas[@]}"} | gum choose)"
  else
    log "Available custom schemas:"
    local i=1
    for schema in ${schemas[@]+"${schemas[@]}"}; do
      log "  ${i}) ${schema}"
      i=$((i + 1))
    done
    local choice
    choice="$(prompt "Select a schema to install [1-${#schemas[@]}]: ")"
    [[ "${choice}" =~ ^[0-9]+$ ]] || die "Invalid schema selection"
    [[ "${choice}" -ge 1 && "${choice}" -le "${#schemas[@]}" ]] || die "Invalid schema selection"
    SELECTED_SCHEMA="${schemas[$((choice - 1))]}"
  fi

  local found=0
  for schema in ${schemas[@]+"${schemas[@]}"}; do
    if [[ "${schema}" == "${SELECTED_SCHEMA}" ]]; then
      found=1
      break
    fi
  done
  [[ "${found}" -eq 1 ]] || die "Unknown schema '${SELECTED_SCHEMA}'. Available: ${schemas[*]}"
  if [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" && -f "${SCHEMA_ROOT}/packages/nx-clean-architecture/schema/schema.yaml" ]]; then
    return
  fi
  [[ -f "${SCHEMA_ROOT}/openspec/schemas/${SELECTED_SCHEMA}/schema.yaml" ]] || die "Schema '${SELECTED_SCHEMA}' is missing schema.yaml"
}

