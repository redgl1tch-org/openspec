#!/usr/bin/env bash
set -euo pipefail

SCHEMAS_REPO="${OPENSPEC_SCHEMAS_REPO:-https://github.com/redgl1tch-org/openspec}"
SCHEMAS_REF="${OPENSPEC_SCHEMAS_REF:-main}"

installer_dir=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  installer_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

if [[ -z "${installer_dir}" || ! -f "${installer_dir}/steps/setup_tty.sh" ]]; then
  bundled_installer=""
  if [[ -n "${OPENSPEC_SCHEMAS_SOURCE:-}" ]]; then
    bundled_installer="${OPENSPEC_SCHEMAS_SOURCE}/packages/nx-clean-architecture/installer/install.sh"
  fi
  if [[ -n "${bundled_installer}" && -f "${bundled_installer}" && -f "$(dirname "${bundled_installer}")/steps/setup_tty.sh" ]]; then
    exec bash "${bundled_installer}" "$@"
  fi

  bootstrap_workdir="$(mktemp -d "${TMPDIR:-/tmp}/openspec-schemas.XXXXXX")"
  curl -fsSL "${SCHEMAS_REPO}/archive/${SCHEMAS_REF}.tar.gz" -o "${bootstrap_workdir}/schemas.tar.gz"
  tar -xzf "${bootstrap_workdir}/schemas.tar.gz" -C "${bootstrap_workdir}"
  bootstrap_root="$(find "${bootstrap_workdir}" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
  bundled_installer="${bootstrap_root}/packages/nx-clean-architecture/installer/install.sh"
  if [[ -z "${bootstrap_root}" || ! -f "${bundled_installer}" || ! -f "${bootstrap_root}/packages/nx-clean-architecture/installer/steps/setup_tty.sh" ]]; then
    rm -rf "${bootstrap_workdir}"
    printf 'install.sh: Piped installer could not load packages/nx-clean-architecture/installer from %s@%s\n' "${SCHEMAS_REPO}" "${SCHEMAS_REF}" >&2
    exit 1
  fi
  export OPENSPEC_SCHEMAS_SOURCE="${bootstrap_root}"
  export WORKDIR="${bootstrap_workdir}"
  exec bash "${bundled_installer}" "$@"
fi

# Load steps
source "${installer_dir}/steps/setup_tty.sh"
source "${installer_dir}/steps/install_gum.sh"
source "${installer_dir}/steps/install_openspec_cli.sh"
source "${installer_dir}/steps/fetch_schemas.sh"
source "${installer_dir}/steps/select_schema.sh"
source "${installer_dir}/steps/ensure_nx_workspace.sh"
source "${installer_dir}/steps/init_openspec.sh"
source "${installer_dir}/steps/install_skills.sh"
source "${installer_dir}/steps/copy_schema.sh"
source "${installer_dir}/steps/copy_engineer_skills.sh"
source "${installer_dir}/steps/copy_plugin.sh"
source "${installer_dir}/steps/set_schema_config.sh"
source "${installer_dir}/steps/verify_install.sh"
source "${installer_dir}/steps/commit_workspace.sh"


NX_SCHEMA="nx-clean-architecture"
NX_PLUGIN_VERSION="${OPENSPEC_NX_PLUGIN_VERSION:-0.0.0-beta}"
NX_PLUGIN_REPOSITORY="${OPENSPEC_NX_PLUGIN_REPOSITORY:-redgl1tch-org/openspec}"
WORKDIR="${WORKDIR:-}"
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
  if use_gum_ui; then
    log "${title}"
  fi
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



run_skills_add() {
  local title="$1"
  shift
  local skills_args=("$@" -p -y -q --gitignore)
  run_step "${title}" npx "${skills_args[@]}"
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
  commit_workspace
}

main "$@"
