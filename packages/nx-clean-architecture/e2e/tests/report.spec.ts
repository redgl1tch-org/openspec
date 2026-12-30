import { describe, expect, it } from 'vitest';
import { buildReport, parseTaskJournal, parseTasks } from '../src/lib/report.ts';

describe('parseTasks', () => {
  it('reads task ids, descriptions, completion, skills, and verification', () => {
    const tasks = parseTasks([
      '## Wave 1',
      '- [x] [TASK-001] Add project domain',
      '  Skill: backend-engineer',
      '  Verify: pnpm nx test api',
      '- [ ] [TASK-002] Add dashboard',
      '  Skill: frontend-engineer',
      '  Verify: pnpm nx test frontend',
    ].join('\n'));

    expect(tasks).toEqual([
      {
        id: 'TASK-001',
        description: 'Add project domain',
        completed: true,
        skill: 'backend-engineer',
        verify: 'pnpm nx test api',
      },
      {
        id: 'TASK-002',
        description: 'Add dashboard',
        completed: false,
        skill: 'frontend-engineer',
        verify: 'pnpm nx test frontend',
      },
    ]);
  });
});

describe('parseTaskJournal', () => {
  it('ignores malformed entries and keeps valid task diagnostics', () => {
    expect(parseTaskJournal([
      { taskId: 'TASK-001', status: 'completed', whatWentWrong: 'None', skillCorrection: 'None' },
      { taskId: 'TASK-002', status: 'unknown' },
      null,
    ])).toEqual([
      { taskId: 'TASK-001', status: 'completed', whatWentWrong: 'None', skillCorrection: 'None' },
    ]);
  });
});

describe('buildReport', () => {
  it('reports stored artifact preparation and incomplete tasks with a next-step recommendation', () => {
    const report = buildReport({
      runId: 'run-1',
      workspacePath: '/tmp/nexus',
      artifactPreparationExitCode: 0,
      applyExitCode: 1,
      tasksMarkdown: '- [ ] [TASK-009] Add task dependencies',
      journal: [{
        taskId: 'TASK-009',
        status: 'blocked',
        whatWentWrong: 'The migration check failed.',
        skillCorrection: 'Document how to run and diagnose the migration check before retrying.',
      }],
    });

    expect(report).toContain('Stored artifact preparation exit code: 0');
    expect(report).toContain('Tasks complete: 0/1');
    expect(report).toContain('TASK-009: Add task dependencies');
    expect(report).toContain('The migration check failed.');
    expect(report).toContain('Document how to run and diagnose the migration check before retrying.');
    expect(report).toContain('INCOMPLETE');
  });

  it('flags disagreement between a checked task and its failure journal entry', () => {
    const report = buildReport({
      runId: 'run-2',
      workspacePath: '/tmp/nexus',
      applyExitCode: 0,
      tasksMarkdown: '- [x] [TASK-010] Add audit history',
      journal: [{
        taskId: 'TASK-010',
        status: 'failed',
        whatWentWrong: 'Audit event test failed.',
        skillCorrection: 'Require the audit test to pass before checking a task.',
      }],
    });

    expect(report).toContain('INCONSISTENT');
    expect(report).toContain('Overall result: **INCOMPLETE**');
  });
});
