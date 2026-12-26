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

