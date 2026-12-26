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

