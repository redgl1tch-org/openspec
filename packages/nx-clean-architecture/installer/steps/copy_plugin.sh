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

