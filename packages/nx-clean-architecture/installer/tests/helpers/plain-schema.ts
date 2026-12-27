import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tempDir } from './fs.ts';

export function writePlainWorkflowSource(): string {
  const source = tempDir('openspec-install-source-');
  const schemaDir = join(source, 'openspec/schemas/plain-workflow');
  mkdirSync(join(schemaDir, 'templates'), { recursive: true });
  writeFileSync(
    join(schemaDir, 'schema.yaml'),
    `name: plain-workflow
version: 1
description: Minimal schema for installer tests
artifacts:
  - id: proposal
    generates: proposal.md
    template: proposal.md
    description: Define intent
    requires: []
apply:
  requires: [proposal]
  tracks: proposal.md
`
  );
  writeFileSync(join(schemaDir, 'templates/proposal.md'), '# Proposal\n');
  return source;
}
