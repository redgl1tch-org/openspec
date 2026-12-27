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

