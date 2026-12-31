export type TaskStatus = 'completed' | 'failed' | 'blocked';

export interface TaskRecord {
  id: string;
  description: string;
  completed: boolean;
  skill?: string;
  verify?: string;
}

export interface TaskJournalEntry {
  taskId: string;
  status: TaskStatus;
  whatWentWrong: string;
  skillCorrection: string;
}

export interface ReportInput {
  runId: string;
  workspacePath: string;
  artifactPreparationExitCode?: number;
  applyExitCode?: number;
  tasksMarkdown?: string;
  journal?: TaskJournalEntry[];
  verificationMarkdown?: string;
  failure?: string;
}

export function parseTasks(markdown: string): TaskRecord[] {
  const tasks: TaskRecord[] = [];
  let current: TaskRecord | undefined;

  const flush = () => {
    if (current) tasks.push(current);
    current = undefined;
  };

  for (const line of markdown.split(/\r?\n/)) {
    const checkbox = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/);
    if (checkbox) {
      flush();
      const id = checkbox[2].match(/\[(TASK-\d+)\]/)?.[1];
      if (!id) continue;
      current = {
        id,
        description: checkbox[2].replace(/\[TASK-\d+\]\s*/, '').trim(),
        completed: checkbox[1].toLowerCase() === 'x',
      };
      continue;
    }

    if (!current) continue;
    const metadata = line.match(/^\s*(Skill|Verify):\s*(.*)$/);
    if (metadata?.[1] === 'Skill') current.skill = metadata[2].trim();
    if (metadata?.[1] === 'Verify') current.verify = metadata[2].trim();
  }
  flush();
  return tasks;
}

export function parseTaskJournal(value: unknown): TaskJournalEntry[] {
  if (!Array.isArray(value)) return [];
  const validStatuses = new Set<TaskStatus>(['completed', 'failed', 'blocked']);
  return value.flatMap((candidate): TaskJournalEntry[] => {
    if (!candidate || typeof candidate !== 'object') return [];
    const entry = candidate as Record<string, unknown>;
    if (
      typeof entry.taskId !== 'string' ||
      typeof entry.status !== 'string' ||
      !validStatuses.has(entry.status as TaskStatus)
    ) {
      return [];
    }
    return [{
      taskId: entry.taskId,
      status: entry.status as TaskStatus,
      whatWentWrong: typeof entry.whatWentWrong === 'string' ? entry.whatWentWrong : '',
      skillCorrection: typeof entry.skillCorrection === 'string' ? entry.skillCorrection : '',
    }];
  });
}

export interface VerificationSummary {
  planned: string[];
  statuses: Map<string, string>;
  passed: boolean;
  issues: string[];
  finalOutcome: string;
}

export function parseVerificationResults(markdown: string): VerificationSummary {
  const planned = [...markdown.matchAll(/^### (VER-\d+)\b/gm)].map(match => match[1]);
  const statuses = new Map<string, string>();
  const issues: string[] = [];
  const resultBlocks = [...markdown.matchAll(/### (VER-\d+) result\s*\n([\s\S]*?)(?=### |$)/g)];
  const compact = [...markdown.matchAll(/^- (VER-\d+):\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/gm)];

  if (resultBlocks.length > 0) {
    for (const match of resultBlocks) {
      const id = match[1];
      const block = match[2];
      const status = block.match(/^- Status:\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/m)?.[1];
      if (!status) {
        issues.push(`${id}: missing Status`);
        continue;
      }
      statuses.set(id, status);
      if (status !== 'PASSED' && status !== 'NOT_APPLICABLE') {
        issues.push(`${id}: ${status}`);
      }
      if (status === 'PASSED') {
        const executed = (block.match(/^- Executed:\s*(.*)$/m)?.[1] ?? '').trim();
        const observed = (block.match(/^- Observed:\s*(.*)$/m)?.[1] ?? '').trim();
        if (!executed || executed.startsWith('<!--') || /not\s+(run|executed)|pending|unexecuted/i.test(executed)) {
          issues.push(`${id}: PASSED without executed evidence`);
        }
        if (!observed || observed.startsWith('<!--') || /no product implementation exists|does not exist|not implemented|not\s+(run|executed)|unexecuted/i.test(observed)) {
          issues.push(`${id}: PASSED without observed evidence`);
        }
      }
      if (status === 'NOT_APPLICABLE') {
        const deviations = (block.match(/^- Deviations:\s*(.*)$/m)?.[1] ?? '').trim();
        if (!deviations || deviations.startsWith('<!--')) {
          issues.push(`${id}: NOT_APPLICABLE needs a reason`);
        }
      }
    }
  } else if (compact.length > 0) {
    for (const match of compact) {
      const id = match[1];
      const status = match[2];
      statuses.set(id, status);
      if (status !== 'PASSED') issues.push(`${id}: ${status}`);
      if (status === 'PASSED') issues.push(`${id}: PASSED requires block evidence`);
    }
  } else {
    issues.push('No verification result statuses');
  }

  for (const id of planned) {
    if (!statuses.has(id)) issues.push(`${id}: missing result`);
  }

  const finalOutcomeMatch = markdown.match(/### Final outcome\s*\n([\s\S]*?)(?=### |$)/);
  const finalOutcome = (finalOutcomeMatch?.[1] ?? '').trim();
  if (/\bPASSED\b/i.test(finalOutcome)) {
    const nonPassing = planned.filter(id => statuses.get(id) !== 'PASSED');
    if (nonPassing.length) {
      issues.push(`Final outcome claims PASSED but ${nonPassing.join(', ')} is not PASSED`);
    }
  }

  const passed = planned.length > 0 && issues.length === 0 && planned.every(id => statuses.get(id) === 'PASSED');
  return { planned, statuses, passed, issues, finalOutcome };
}

export function buildReport(input: ReportInput): string {
  const tasks = parseTasks(input.tasksMarkdown ?? '');
  const journalById = new Map((input.journal ?? []).map(entry => [entry.taskId, entry]));
  const completed = tasks.filter(task => task.completed).length;
  const inconsistent = tasks.some(task => {
    const journalStatus = journalById.get(task.id)?.status;
    return task.completed && journalStatus !== undefined && journalStatus !== 'completed';
  });
  const verification = parseVerificationResults(input.verificationMarkdown ?? '');
  const processPassed = tasks.length > 0 && completed === tasks.length && input.applyExitCode === 0 && !inconsistent;
  const passed = processPassed && (input.verificationMarkdown === undefined || verification.passed);
  const lines = [
    '# NEXUS agentic e2e report',
    '',
    `- Run: \`${input.runId}\``,
    `- Workspace: \`${input.workspacePath}\``,
    `- Stored artifact preparation exit code: ${formatExitCode(input.artifactPreparationExitCode)}`,
    `- Apply agent exit code: ${formatExitCode(input.applyExitCode)}`,
    `- Product verification: ${input.verificationMarkdown === undefined ? 'not provided' : verification.passed ? 'PASSED' : `FAILED (${verification.issues.join('; ')})`}`,
    `- Tasks complete: ${completed}/${tasks.length}`,
    `- Overall result: **${passed ? 'PASSED' : 'INCOMPLETE'}**`,
    '',
  ];

  if (input.failure) {
    lines.push('## Run-level issue', '', input.failure, '');
  }

  lines.push(
    '## Task results',
    '',
    '| Task | Result | What went wrong | Suggested skill correction |',
    '| --- | --- | --- | --- |',
  );

  for (const task of tasks) {
    const journal = journalById.get(task.id);
    const journalConflictsWithCheckbox = task.completed && journal && journal.status !== 'completed';
    const status = journalConflictsWithCheckbox
      ? 'INCONSISTENT'
      : task.completed
        ? 'COMPLETED'
        : journal?.status.toUpperCase() ?? 'NOT COMPLETED';
    const issue = journalConflictsWithCheckbox
      ? `Task checkbox is complete but journal reports ${journal.status}: ${journal.whatWentWrong || 'no reason recorded.'}`
      : task.completed
        ? journal?.whatWentWrong || 'No issue reported for this task.'
        : journal?.whatWentWrong || 'The task was not marked complete. See the apply log for the stopping point.';
    const correction = journal?.skillCorrection ||
      (task.completed
        ? 'No skill change indicated by the captured execution.'
        : 'Add a task-specific diagnosis and recovery instruction to openspec-apply-change after reviewing the apply log.');
    lines.push(
      `| ${escapeCell(`${task.id}: ${task.description}`)} | ${status} | ${escapeCell(issue)} | ${escapeCell(correction)} |`,
    );
  }

  if (tasks.length === 0) {
    lines.push('| — | BLOCKED | No tracked TASK-NNN entries were found in tasks.md. | Ensure the committed fixture contains a schema-valid tasks.md before approval. |');
  }

  lines.push(
    '',
    '## Evidence',
    '',
    '- `fixture-copy.log`: committed OpenSpec artifact fixture copied into the isolated workspace.',
    '- `fixture-validation.log` and `task-check.log`: committed change validation evidence.',
    '- `openspec-new-change.log`: OpenSpec change scaffolding output.',
    '- `apply.log`: openspec-apply-change session output.',
    '- `.e2e/task-journal.json`: per-task diagnostics returned by the apply agent.',
    '- `openspec/changes/nexus-project-management/verification.md`: implementation verification evidence.',
    '',
    'The report summarizes captured files and agent output; it does not modify the installed skill.',
    '',
  );
  return lines.join('\n');
}

function formatExitCode(code: number | undefined): string {
  return code === undefined ? 'not run' : String(code);
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>').trim();
}
