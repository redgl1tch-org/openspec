#!/usr/bin/env bash
set -euo pipefail

SCHEMAS_REPO="${OPENSPEC_SCHEMAS_REPO:-https://github.com/redgl1tch-org/openspec}"
SCHEMAS_REF="${OPENSPEC_SCHEMAS_REF:-main}"
NX_SCHEMA="nx-clean-architecture"
WORKDIR=""
SCHEMA_ROOT=""
SELECTED_SCHEMA=""
TTY_IN=""

cleanup() {
  if [[ -n "${WORKDIR}" && -d "${WORKDIR}" ]]; then
    rm -rf "${WORKDIR}"
  fi
}
trap cleanup EXIT

log() {
  printf '%s\n' "$*"
}

die() {
  printf 'install.sh: %s\n' "$*" >&2
  exit 1
}

have() {
  command -v "$1" >/dev/null 2>&1
}

setup_tty() {
  if [[ -r /dev/tty ]] && { : < /dev/tty; } 2>/dev/null; then
    TTY_IN="/dev/tty"
  fi
}

prompt() {
  local message="$1"
  local reply=""
  if [[ -z "${TTY_IN}" ]]; then
    die "No TTY available for prompt: ${message}"
  fi
  printf '%s' "${message}" > /dev/tty
  IFS= read -r reply < "${TTY_IN}" || true
  printf '%s' "${reply}"
}

confirm() {
  local message="$1"
  if [[ "${OPENSPEC_YES:-}" == "1" ]]; then
    return 0
  fi
  local reply
  reply="$(prompt "${message} [y/N] ")"
  [[ "${reply}" == "y" || "${reply}" == "Y" || "${reply}" == "yes" ]]
}

is_nx_workspace() {
  [[ -f nx.json ]] && return 0
  [[ -f package.json ]] && grep -Eq '"nx"[[:space:]]*:' package.json
}

ensure_path() {
  case ":${PATH}:" in
    *":${HOME}/.local/bin:"*) ;;
    *) PATH="${HOME}/.local/bin:${PATH}" ;;
  esac
  export PATH
}

install_openspec_cli() {
  ensure_path
  if have openspec; then
    if [[ "${OPENSPEC_SKIP_CLI_UPDATE:-}" != "1" ]]; then
      log "Updating OpenSpec CLI to the latest version..."
      if openspec version 2>/dev/null | grep -qi standalone; then
        openspec install
      elif have npm; then
        npm install -g @fission-ai/openspec@latest
      else
        curl -fsSL https://openspec.dev/cli/install.sh | sh
      fi
      ensure_path
    fi
  else
    log "Installing the latest OpenSpec CLI..."
    curl -fsSL https://openspec.dev/cli/install.sh | sh
    ensure_path
  fi
  have openspec || die "openspec is not on PATH after installation"
  openspec --version
}

fetch_schemas() {
  if [[ -n "${OPENSPEC_SCHEMAS_SOURCE:-}" ]]; then
    SCHEMA_ROOT="${OPENSPEC_SCHEMAS_SOURCE}"
    [[ -d "${SCHEMA_ROOT}/openspec/schemas" ]] || die "OPENSPEC_SCHEMAS_SOURCE is missing openspec/schemas"
    return
  fi

  WORKDIR="$(mktemp -d "${TMPDIR:-/tmp}/openspec-schemas.XXXXXX")"
  local archive="${WORKDIR}/schemas.tar.gz"
  log "Downloading custom schemas from ${SCHEMAS_REPO} (${SCHEMAS_REF})..."
  curl -fsSL "${SCHEMAS_REPO}/archive/${SCHEMAS_REF}.tar.gz" -o "${archive}"
  tar -xzf "${archive}" -C "${WORKDIR}"
  SCHEMA_ROOT="$(find "${WORKDIR}" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
  [[ -n "${SCHEMA_ROOT}" && -d "${SCHEMA_ROOT}/openspec/schemas" ]] || die "Downloaded archive does not contain openspec/schemas"
}

list_schemas() {
  local schema_yaml
  local schemas=()
  for schema_yaml in "${SCHEMA_ROOT}"/openspec/schemas/*/schema.yaml; do
    [[ -f "${schema_yaml}" ]] || continue
    schemas+=("$(basename "$(dirname "${schema_yaml}")")")
  done
  [[ "${#schemas[@]}" -gt 0 ]] || die "No custom schemas found under openspec/schemas"
  printf '%s\n' "${schemas[@]}"
}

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
  else
    log "Available custom schemas:"
    local i=1
    for schema in "${schemas[@]}"; do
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
  for schema in "${schemas[@]}"; do
    if [[ "${schema}" == "${SELECTED_SCHEMA}" ]]; then
      found=1
      break
    fi
  done
  [[ "${found}" -eq 1 ]] || die "Unknown schema '${SELECTED_SCHEMA}'. Available: ${schemas[*]}"
  [[ -f "${SCHEMA_ROOT}/openspec/schemas/${SELECTED_SCHEMA}/schema.yaml" ]] || die "Schema '${SELECTED_SCHEMA}' is missing schema.yaml"
}

enter_created_workspace() {
  if is_nx_workspace; then
    return
  fi

  local dir
  local matches=()
  for dir in *; do
    [[ -d "${dir}" && -f "${dir}/nx.json" ]] || continue
    matches+=("${dir}")
  done

  if [[ "${#matches[@]}" -eq 1 ]]; then
    cd "${matches[0]}"
    log "Continuing in Nx workspace: $(pwd)"
    return
  fi

  die "create-nx-workspace did not leave an Nx workspace in this directory"
}

ensure_nx_workspace() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  if is_nx_workspace; then
    return 0
  fi

  have pnpx || die "pnpx is required to create an Nx workspace"
  log "This directory is not an Nx workspace. Creating one with pnpx create-nx-workspace@latest..."
  if [[ -n "${TTY_IN}" ]]; then
    pnpx create-nx-workspace@latest < "${TTY_IN}"
  else
    pnpx create-nx-workspace@latest
  fi
  enter_created_workspace
  is_nx_workspace || die "Nx workspace was not created"
}

init_openspec() {
  if [[ ! -d openspec ]]; then
    openspec init --tools none --no-animation
  fi
  [[ -d openspec ]] || die "openspec init did not create openspec/"
}

install_skills() {
  have npx || die "npx is required to install OpenSpec skills from skills.sh"
  log "Installing OpenSpec skills from skills.sh into this project..."
  local skills_args=(skills add Fission-AI/OpenSpec --copy)
  if [[ "${OPENSPEC_YES:-}" == "1" || -z "${TTY_IN}" ]]; then
    skills_args+=(-y)
  fi
  if [[ -n "${TTY_IN}" && "${OPENSPEC_YES:-}" != "1" ]]; then
    npx "${skills_args[@]}" < "${TTY_IN}"
  else
    npx "${skills_args[@]}"
  fi
}

copy_schema() {
  local source="${SCHEMA_ROOT}/openspec/schemas/${SELECTED_SCHEMA}"
  local target="openspec/schemas/${SELECTED_SCHEMA}"
  mkdir -p openspec/schemas
  if [[ -d "${target}" ]]; then
    confirm "Schema ${SELECTED_SCHEMA} already exists. Replace it?" || die "Schema replacement cancelled"
    rm -rf "${target}"
  fi
  cp -R "${source}" "${target}"
}

set_schema_config() {
  local config="openspec/config.yaml"
  mkdir -p openspec
  if [[ ! -f "${config}" ]]; then
    printf 'schema: %s\n' "${SELECTED_SCHEMA}" > "${config}"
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
}

verify_install() {
  openspec schema which "${SELECTED_SCHEMA}"
  openspec schema validate "${SELECTED_SCHEMA}"
  log ""
  log "OpenSpec install complete"
  log "  CLI: $(openspec --version)"
  log "  Schema: ${SELECTED_SCHEMA}"
  log "  Root: $(pwd)"
  log "Next: openspec new change <name>"
}

main() {
  case "$(uname -s)" in
    Darwin|Linux) ;;
    *) die "This installer supports macOS and Linux" ;;
  esac

  setup_tty
  install_openspec_cli
  fetch_schemas
  select_schema
  ensure_nx_workspace
  init_openspec
  install_skills
  copy_schema
  set_schema_config
  verify_install
}

main "$@"
