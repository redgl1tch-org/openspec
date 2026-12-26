set_schema_config() {
  local config="openspec/config.yaml"
  mkdir -p openspec
  if [[ ! -f "${config}" ]]; then
    printf 'schema: %s\n' "${SELECTED_SCHEMA}" > "${config}"
    ensure_schema_context
    ensure_schema_guidance
    return
  fi
  if grep -Eq '^schema:[[:space:]]*' "${config}"; then
    local tmp
    tmp="$(mktemp "${TMPDIR:-/tmp}/openspec-config.XXXXXX")"
    awk -v schema="${SELECTED_SCHEMA}" '
      BEGIN { replaced = 0 }
      /^schema:[[:space:]]*/ && replaced == 0 {
        print "schema: " schema
        replaced = 1
        next
      }
      { print }
    ' "${config}" > "${tmp}"
    mv "${tmp}" "${config}"
  else
    local tmp
    tmp="$(mktemp "${TMPDIR:-/tmp}/openspec-config.XXXXXX")"
    {
      printf 'schema: %s\n' "${SELECTED_SCHEMA}"
      cat "${config}"
    } > "${tmp}"
    mv "${tmp}" "${config}"
  fi
  ensure_schema_context
  ensure_schema_guidance
}

