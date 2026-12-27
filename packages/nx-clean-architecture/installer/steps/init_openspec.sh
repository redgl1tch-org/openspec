init_openspec() {
  if [[ ! -d openspec ]]; then
    run_step "Initializing OpenSpec..." openspec init --tools none --no-animation
  fi
  [[ -d openspec ]] || die "openspec init did not create openspec/"
}

