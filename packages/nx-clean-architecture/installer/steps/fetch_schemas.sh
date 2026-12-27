fetch_schemas() {
  if [[ -n "${OPENSPEC_SCHEMAS_SOURCE:-}" ]]; then
    SCHEMA_ROOT="${OPENSPEC_SCHEMAS_SOURCE}"
    if [[ ! -d "${SCHEMA_ROOT}/openspec/schemas" && ! -f "${SCHEMA_ROOT}/packages/nx-clean-architecture/schema/schema.yaml" ]]; then
      die "OPENSPEC_SCHEMAS_SOURCE has no packaged schema or openspec/schemas directory"
    fi
    return
  fi

  WORKDIR="$(mktemp -d "${TMPDIR:-/tmp}/openspec-schemas.XXXXXX")"
  export WORKDIR SCHEMAS_REPO SCHEMAS_REF
  run_step "Downloading custom schemas..." bash -c 'curl -fsSL "${SCHEMAS_REPO}/archive/${SCHEMAS_REF}.tar.gz" -o "${WORKDIR}/schemas.tar.gz" && tar -xzf "${WORKDIR}/schemas.tar.gz" -C "${WORKDIR}"'
  SCHEMA_ROOT="$(find "${WORKDIR}" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
  if [[ -z "${SCHEMA_ROOT}" ]] || { [[ ! -d "${SCHEMA_ROOT}/openspec/schemas" ]] && [[ ! -f "${SCHEMA_ROOT}/packages/nx-clean-architecture/schema/schema.yaml" ]]; }; then
    die "Downloaded archive does not contain openspec/schemas or a packaged schema"
  fi
}

