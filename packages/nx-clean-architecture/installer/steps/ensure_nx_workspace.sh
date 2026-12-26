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

