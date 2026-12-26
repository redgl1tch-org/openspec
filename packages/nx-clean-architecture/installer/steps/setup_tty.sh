setup_tty() {
  if [[ -r /dev/tty ]] && { : < /dev/tty; } 2>/dev/null; then
    TTY_IN="/dev/tty"
  fi
}

