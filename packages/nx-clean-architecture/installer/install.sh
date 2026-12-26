#!/usr/bin/env bash
set -euo pipefail

SCHEMAS_REPO="${OPENSPEC_SCHEMAS_REPO:-https://github.com/redgl1tch-org/openspec}"
SCHEMAS_REF="${OPENSPEC_SCHEMAS_REF:-main}"
NX_SCHEMA="nx-clean-architecture"
NX_PLUGIN_VERSION="${OPENSPEC_NX_PLUGIN_VERSION:-0.0.0-beta}"
NX_PLUGIN_REPOSITORY="${OPENSPEC_NX_PLUGIN_REPOSITORY:-redgl1tch-org/openspec}"
WORKDIR=""
GUM_WORKDIR=""
SCHEMA_ROOT=""
SELECTED_SCHEMA=""
TTY_IN=""

cleanup() {
  if [[ -n "${WORKDIR}" && -d "${WORKDIR}" ]]; then
    rm -rf "${WORKDIR}"
  fi
  if [[ -n "${GUM_WORKDIR}" && -d "${GUM_WORKDIR}" ]]; then
    rm -rf "${GUM_WORKDIR}"
  fi
}
trap cleanup EXIT

have() {
  command -v "$1" >/dev/null 2>&1
}

use_gum() {
  have gum
}

use_gum_ui() {
  use_gum && [[ -n "${TTY_IN}" ]]
}

log() {
  if use_gum; then
    gum log --level info "$*"
  else
    printf '%s\n' "$*"
  fi
}

die() {
  if use_gum; then
    gum style --foreground 196 "install.sh: $*" >&2
  else
    printf 'install.sh: %s\n' "$*" >&2
  fi
  exit 1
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
  if use_gum_ui; then
    gum confirm "${message}"
    return
  fi
  local reply
  reply="$(prompt "${message} [y/N] ")"
  [[ "${reply}" == "y" || "${reply}" == "Y" || "${reply}" == "yes" ]]
}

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

run_step() {
  local title="$1"
  shift
  local outfile status
  outfile="$(mktemp "${TMPDIR:-/tmp}/openspec-step.XXXXXX")"
  set +e
  if use_gum_ui; then
    gum spin --spinner dot --title "${title}" -- \
      bash -c 'outfile="$1"; shift; "$@" >"${outfile}" 2>&1' bash "${outfile}" "$@"
    status=$?
  else
    log "${title}"
    "$@" >"${outfile}" 2>&1
    status=$?
  fi
  set -e
  if [[ "${status}" -ne 0 ]]; then
    cat "${outfile}" >&2
    rm -f "${outfile}"
    return "${status}"
  fi
  rm -f "${outfile}"
}

gum_os_arch() {
  local os arch
  case "$(uname -s)" in
    Darwin) os="Darwin" ;;
    Linux) os="Linux" ;;
    *) die "Gum install supports macOS and Linux" ;;
  esac
  case "$(uname -m)" in
    arm64|aarch64) arch="arm64" ;;
    x86_64|amd64) arch="x86_64" ;;
    *) die "Unsupported architecture for Gum: $(uname -m)" ;;
  esac
  printf '%s %s\n' "${os}" "${arch}"
}

latest_gum_version() {
  local latest
  latest="$(curl -fsSL -o /dev/null -w '%{url_effective}' https://github.com/charmbracelet/gum/releases/latest)"
  latest="${latest##*/}"
  latest="${latest#v}"
  [[ -n "${latest}" ]] || die "Could not resolve the latest Gum version"
  printf '%s\n' "${latest}"
}

install_gum() {
  ensure_path
  if have gum; then
    return
  fi
  if [[ "${OPENSPEC_SKIP_GUM_INSTALL:-}" == "1" ]]; then
    return
  fi

  local os arch version archive binary
  read -r os arch < <(gum_os_arch)
  version="$(latest_gum_version)"
  GUM_WORKDIR="$(mktemp -d "${TMPDIR:-/tmp}/openspec-gum.XXXXXX")"
  archive="${GUM_WORKDIR}/gum.tar.gz"
  log "Installing Gum ${version}..."
  curl -fsSL "https://github.com/charmbracelet/gum/releases/download/v${version}/gum_${version}_${os}_${arch}.tar.gz" -o "${archive}"
  tar -xzf "${archive}" -C "${GUM_WORKDIR}"
  binary="$(find "${GUM_WORKDIR}" -type f -name gum | head -n 1)"
  [[ -n "${binary}" ]] || die "Downloaded Gum archive does not contain a gum binary"
  mkdir -p "${HOME}/.local/bin"
  cp "${binary}" "${HOME}/.local/bin/gum"
  chmod +x "${HOME}/.local/bin/gum"
  ensure_path
  have gum || die "gum is not on PATH after installation"
}

install_openspec_cli() {
  ensure_path
  if have openspec; then
    if [[ "${OPENSPEC_SKIP_CLI_UPDATE:-}" != "1" ]]; then
      if openspec version 2>/dev/null | grep -qi standalone; then
        run_step "Updating OpenSpec CLI..." openspec install
      elif have npm; then
        run_step "Updating OpenSpec CLI..." npm install -g @fission-ai/openspec@latest
      else
        run_step "Updating OpenSpec CLI..." bash -c 'curl -fsSL https://openspec.dev/cli/install.sh | sh'
      fi
      ensure_path
    fi
  else
    run_step "Installing the latest OpenSpec CLI..." bash -c 'curl -fsSL https://openspec.dev/cli/install.sh | sh'
    ensure_path
  fi
  have openspec || die "openspec is not on PATH after installation"
}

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

list_schemas() {
  local schema_yaml
  local schema_name
  local existing
  local found
  local schemas=()
  if [[ -f "${SCHEMA_ROOT}/packages/nx-clean-architecture/schema/schema.yaml" ]]; then
    schemas+=("${NX_SCHEMA}")
  fi
  for schema_yaml in "${SCHEMA_ROOT}"/openspec/schemas/*/schema.yaml; do
    [[ -f "${schema_yaml}" ]] || continue
    schema_name="$(basename "$(dirname "${schema_yaml}")")"
    found=0
    for existing in ${schemas[@]+"${schemas[@]}"}; do
      [[ "${existing}" == "${schema_name}" ]] && found=1 && break
    done
    [[ "${found}" -eq 1 ]] || schemas+=("${schema_name}")
  done
  [[ "${#schemas[@]}" -gt 0 ]] || die "No custom schemas found under openspec/schemas"
    printf '%s\n' ${schemas[@]+"${schemas[@]}"}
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

list_nx_children() {
  local dir
  for dir in *; do
    [[ -d "${dir}" && -f "${dir}/nx.json" ]] || continue
    printf '%s\n' "${dir}"
  done
}

enter_created_workspace() {
  local before="$1"
  if is_nx_workspace; then
    return
  fi

  local dir
  local matches=()
  while IFS= read -r dir; do
    [[ -n "${dir}" ]] || continue
    if ! printf '%s\n' "${before}" | grep -Fxq "${dir}"; then
      matches+=("${dir}")
    fi
  done < <(list_nx_children)

  if [[ "${#matches[@]}" -eq 1 ]]; then
    cd "${matches[0]}"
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
  else
    enter_created_workspace "${existing_nx}"
  fi
  is_nx_workspace || die "Nx workspace was not created"
}

init_openspec() {
  if [[ ! -d openspec ]]; then
    run_step "Initializing OpenSpec..." openspec init --tools none --no-animation
  fi
  [[ -d openspec ]] || die "openspec init did not create openspec/"
}

run_skills_add() {
  local title="$1"
  shift
  local skills_args=("$@" -p -y -q --gitignore)
  run_step "${title}" npx "${skills_args[@]}"
}

install_skills() {
  have npx || die "npx is required to install OpenSpec skills from skills.sh"
  run_skills_add "Installing OpenSpec skills from skills.sh..." \
    skills add Fission-AI/OpenSpec --copy --skill '*'
  if [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]]; then
    run_skills_add "Installing design-system skill..." \
      skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy
    run_skills_add "Installing frontend-design skill..." \
      skills add https://github.com/anthropics/skills --skill frontend-design --copy
  fi
}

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

copy_plugin() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  local source="${SCHEMA_ROOT}/packages/nx-clean-architecture/plugin"
  [[ -f "${source}/package.json" ]] || die "Missing packages/nx-clean-architecture/plugin/package.json in the schema source"
  local package_url="${OPENSPEC_NX_PLUGIN_URL:-https://github.com/${NX_PLUGIN_REPOSITORY}/releases/download/nx-plugin-v${NX_PLUGIN_VERSION}/nx-clean-architecture-plugin-${NX_PLUGIN_VERSION}.tgz}"

  if have pnpm; then
    local nx_version=""
    if [[ -f node_modules/nx/package.json ]]; then
      nx_version="$(node -p "require('./node_modules/nx/package.json').version")"
    fi
    if [[ -n "${nx_version}" ]]; then
      run_step "Linking nx-clean-architecture plugin..." \
        pnpm add -D "${package_url}" \
          "@nx/devkit@${nx_version}" "@nx/js@${nx_version}" \
          "@nx/angular@${nx_version}" "@nx/nest@${nx_version}" \
          --allow-build=@parcel/watcher
    else
      run_step "Linking nx-clean-architecture plugin..." \
        pnpm add -D "${package_url}" --allow-build=@parcel/watcher
    fi
  fi
}

example_config() {
  local path="${SCHEMA_ROOT}/packages/nx-clean-architecture/schema/tests/openspec/examples/config.yaml"
  [[ -f "${path}" ]] || die "Missing schema test example config in the schema source"
  printf '%s\n' "${path}"
}

extract_yaml_block() {
  local file="$1"
  local key="$2"
  awk -v key="${key}" '
    $0 ~ "^" key ":" { printing = 1; print; next }
    printing && $0 ~ "^[A-Za-z0-9_]+:" { exit }
    printing { print }
  ' "${file}"
}

stack_context_body() {
  extract_yaml_block "$(example_config)" context | awk 'NR > 1 { print }'
}

append_stack_context() {
  local config="$1"
  local tmp body_file
  tmp="$(mktemp "${TMPDIR:-/tmp}/openspec-config.XXXXXX")"
  body_file="$(mktemp "${TMPDIR:-/tmp}/openspec-context.XXXXXX")"
  stack_context_body > "${body_file}"
  awk -v bodyfile="${body_file}" '
    function print_body(    line) {
      while ((getline line < bodyfile) > 0) {
        print line
      }
      close(bodyfile)
    }
    BEGIN { in_context = 0; appended = 0 }
    /^context:[[:space:]]*\|/ {
      in_context = 1
      print
      next
    }
    /^context:[[:space:]]*/ && $0 !~ /^context:[[:space:]]*\|/ {
      value = $0
      sub(/^context:[[:space:]]*/, "", value)
      print "context: |"
      if (value != "") {
        print "  " value
      }
      print_body()
      appended = 1
      next
    }
    in_context && /^[A-Za-z0-9_]+:/ {
      print_body()
      appended = 1
      in_context = 0
    }
    { print }
    END {
      if (in_context && !appended) {
        print_body()
      }
    }
  ' "${config}" > "${tmp}"
  mv "${tmp}" "${config}"
  rm -f "${body_file}"
}

ensure_schema_context() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  local config="openspec/config.yaml"
  if grep -Fq 'nx-clean-architecture stack' "${config}"; then
    return 0
  fi
  if grep -Eq '^context:' "${config}"; then
    append_stack_context "${config}"
    return 0
  fi
  extract_yaml_block "$(example_config)" context >> "${config}"
}

ensure_schema_guidance() {
  [[ "${SELECTED_SCHEMA}" == "${NX_SCHEMA}" ]] || return 0
  local config="openspec/config.yaml"
  local key
  for key in rules operations lifecycle; do
    if grep -Eq "^${key}:" "${config}"; then
      continue
    fi
    extract_yaml_block "$(example_config)" "${key}" >> "${config}"
  done
}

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

main() {
  case "$(uname -s)" in
    Darwin|Linux) ;;
    *) die "This installer supports macOS and Linux" ;;
  esac

  setup_tty
  install_gum
  install_openspec_cli
  fetch_schemas
  select_schema
  ensure_nx_workspace
  init_openspec
  install_skills
  copy_schema
  copy_engineer_skills
  copy_plugin
  set_schema_config
  verify_install
}

main "$@"
