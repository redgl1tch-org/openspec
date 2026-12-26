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

