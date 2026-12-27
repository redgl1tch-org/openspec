import { chmodSync, existsSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { tempDir } from './fs.ts';

function stubBin(dir: string, name: string, source: string): string {
  const path = join(dir, name);
  writeFileSync(path, source);
  chmodSync(path, 0o755);
  return path;
}

export function fakeTools(): { bin: string; log: string } {
  const bin = tempDir('openspec-install-bin-');
  const log = join(bin, 'commands.log');
  writeFileSync(log, '');

  stubBin(
    bin,
    'npx',
    `#!/usr/bin/env bash
set -euo pipefail
printf 'npx %s\\n' "$*" >> "${log}"
if [[ "\${1:-}" == "skills" && "\${2:-}" == "add" ]]; then
  mkdir -p .agents/skills/openspec-propose
  printf 'name: openspec-propose\\n' > .agents/skills/openspec-propose/SKILL.md
  if [[ "$*" == *"--skill design-system"* ]]; then
    mkdir -p .agents/skills/design-system
    printf 'name: design-system\\n' > .agents/skills/design-system/SKILL.md
  fi
  if [[ "$*" == *"--skill frontend-design"* ]]; then
    mkdir -p .agents/skills/frontend-design
    printf 'name: frontend-design\\n' > .agents/skills/frontend-design/SKILL.md
  fi
  exit 0
fi
echo "unexpected npx invocation: $*" >&2
exit 1
`
  );

  stubBin(
    bin,
    'pnpm',
    `#!/usr/bin/env bash
set -euo pipefail
printf 'pnpm %s\\n' "$*" >> "${log}"
if [[ "\${OPENSPEC_TEST_FAIL_PNPM:-}" == "1" ]]; then
  echo "pnpm failed for test" >&2
  exit 7
fi
exit 0
`
  );

  stubBin(
    bin,
    'pnpx',
    `#!/usr/bin/env bash
set -euo pipefail
printf 'pnpx %s\\n' "$*" >> "${log}"
if [[ "\${1:-}" == "create-nx-workspace@latest" ]]; then
  name="\${2:-}"
  [[ -n "\${name}" ]] || { echo "missing workspace name" >&2; exit 1; }
  mkdir -p "\${name}"
  printf '{}\\n' > "\${name}/nx.json"
  printf '{"name":"%s","nx":{}}\\n' "\${name}" > "\${name}/package.json"
  exit 0
fi
echo "unexpected pnpx invocation: $*" >&2
exit 1
`
  );

  stubBin(
    bin,
    'gum',
    `#!/usr/bin/env bash
set -euo pipefail
printf 'gum %s\\n' "$*" >> "${log}"
cmd="\${1:-}"
shift || true
case "\$cmd" in
  style|log)
    while [[ "\${1:-}" == -* ]]; do
      if [[ "\$1" == --level || "\$1" == --foreground || "\$1" == --border || "\$1" == --padding || "\$1" == --margin ]]; then
        shift 2 || true
      else
        shift
      fi
    done
    printf '%s\\n' "\$*"
    ;;
  confirm)
    exit 0
    ;;
  choose)
    if [[ "\$#" -gt 0 ]]; then
      printf '%s\\n' "\$1"
    else
      IFS= read -r first || true
      printf '%s\\n' "\$first"
    fi
    ;;
  spin)
    while [[ "\$#" -gt 0 && "\$1" != "--" ]]; do
      shift
    done
    [[ "\${1:-}" == "--" ]] && shift
    exec "\$@"
    ;;
  *)
    exit 0
    ;;
esac
`
  );

  return { bin, log };
}

export function pathWithoutGum(bin: string): string {
  const parts = `${bin}${delimiter}${process.env.PATH ?? ''}`.split(delimiter);
  return parts.filter(dir => dir && !existsSync(join(dir, 'gum'))).join(delimiter);
}
