import { describe, expect, it } from 'vitest';
import { normalizeApprovedArtifact } from '../src/lib/approval.ts';

describe('normalizeApprovedArtifact', () => {
  it('ignores task completion changes but retains the approved task plan', () => {
    const pending = normalizeApprovedArtifact('tasks.md', '- [ ] [TASK-001] Add project tests\n  Verify: VER-004\n');
    const completed = normalizeApprovedArtifact('tasks.md', '- [x] [TASK-001] Add project tests\n  Verify: VER-004\n');
    const changedPlan = normalizeApprovedArtifact('tasks.md', '- [ ] [TASK-001] Skip project tests\n  Verify: VER-004\n');

    expect(completed).toBe(pending);
    expect(changedPlan).not.toBe(pending);
  });

  it('ignores recorded verification outcomes but retains the approved verification plan', () => {
    const pending = normalizeApprovedArtifact(
      'verification.md',
      '# Verification\n\n## Verification Plan\n\nCheck project behavior.\n\n## Verification Results\n\nStatus: PENDING\n',
    );
    const recorded = normalizeApprovedArtifact(
      'verification.md',
      '# Verification\n\n## Verification Plan\n\nCheck project behavior.\n\n## Verification Results\n\nStatus: PASSED\n',
    );
    const changedPlan = normalizeApprovedArtifact(
      'verification.md',
      '# Verification\n\n## Verification Plan\n\nSkip project behavior.\n\n## Verification Results\n\nStatus: PENDING\n',
    );

    expect(recorded).toBe(pending);
    expect(changedPlan).not.toBe(pending);
  });
});
