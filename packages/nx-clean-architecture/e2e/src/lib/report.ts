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

export function buildReport(input: ReportInput): string {
  const tasks = parseTasks(input.tasksMarkdown ?? '');
  const journalById = new Map((input.journal ?? []).map(entry => [entry.taskId, entry]));
  const completed = tasks.filter(task => task.completed).length;
  const inconsistent = tasks.some(task => {
    const journalStatus = journalById.get(task.id)?.status;
    return task.completed && journalStatus !== undefined && journalStatus !== 'completed';
  });
  const passed = tasks.length > 0 && completed === tasks.length && input.applyExitCode === 0 && !inconsistent;
  const lines = [
    '# NEXUS agentic e2e report',
    '',
    `- Run: \`${input.runId}\``,
    `- Workspace: \`${input.workspacePath}\``,
    `- Stored artifact preparation exit code: ${formatExitCode(input.artifactPreparationExitCode)}`,
    `- Apply agent exit code: ${formatExitCode(input.applyExitCode)}`,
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
