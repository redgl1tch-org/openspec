import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { normalizeApprovedArtifact } from './lib/approval.ts';
import { copyFixtureDirectory, digest, snapshotFixtureFiles } from './lib/fixture.ts';
import { buildReport, parseTaskJournal, parseTasks, type TaskJournalEntry } from './lib/report.ts';

const packageRoot = fileURLToPath(new URL('..', import.meta.url));
const repositoryRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const changeId = 'nexus-project-management';
const productPath = join(packageRoot, 'fixtures/nexus-product.md');
const changeFixturePath = join(packageRoot, 'fixtures', changeId);
const installerPath = join(repositoryRoot, 'packages/nx-clean-architecture/installer/install.sh');
const requiredFixtureFiles = [
  '.openspec.yaml',
  'proposal.md',
  'impact.md',
  'scope-approval.md',
  'design.md',
  'verification.md',
  'tasks.md',
  'specs/nexus-authentication/spec.md',
  'specs/nexus-projects/spec.md',
  'specs/nexus-tasks/spec.md',
  'specs/nexus-teams/spec.md',
  'specs/nexus-overview/spec.md',
  'specs/nexus-calendar/spec.md',
  'specs/nexus-notifications/spec.md',
  'specs/nexus-audit/spec.md',
];
const timeoutMs = parsePositiveInteger(process.env.NEXUS_E2E_TIMEOUT_MS, 3 * 60 * 60 * 1000);
const model = process.env.NEXUS_E2E_MODEL;

interface CommandResult {
  code: number;
  stdout: string;
}

interface HumanApproval {
  approver: string;
  artifactDigests: Record<string, string>;
  approvalDigest: string;
  approvalFilename: string;
}

async function main(): Promise<void> {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    printHelp();
    return;
  }
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error('This e2e requires an interactive terminal for the schema-mandated human approvals.');
  }

  const runId = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-');
  const artifactsRoot = join(packageRoot, '.artifacts', runId);
  const installerCwd = join(artifactsRoot, 'installer');
  const workspace = join(installerCwd, 'nexus');
  const logs = {
    installer: join(artifactsRoot, 'installer.log'),
    newChange: join(artifactsRoot, 'openspec-new-change.log'),
    fixtureCopy: join(artifactsRoot, 'fixture-copy.log'),
    apply: join(artifactsRoot, 'apply.log'),
  };
  let artifactPreparationExitCode: number | undefined;
  let applyExitCode: number | undefined;
  let tasksMarkdown = '';
  let journal: TaskJournalEntry[] = [];
  let failure: string | undefined;

  await mkdir(installerCwd, { recursive: true });

  try {
    console.log(`NEXUS e2e output: ${artifactsRoot}`);
    console.log('Installing an isolated Nx workspace named nexus...');
    const installResult = await runCommand(
      'bash',
      [installerPath],
      installerCwd,
      {
        ...process.env,
        OPENSPEC_SCHEMA: 'nx-clean-architecture',
        OPENSPEC_NX_NAME: 'nexus',
        OPENSPEC_SCHEMAS_SOURCE: repositoryRoot,
        OPENSPEC_SKIP_CLI_UPDATE: '1',
        OPENSPEC_SKIP_GUM_INSTALL: '1',
        OPENSPEC_TELEMETRY: '0',
        OPENSPEC_YES: '1',
        XDG_CONFIG_HOME: join(artifactsRoot, '.config'),
        XDG_DATA_HOME: join(artifactsRoot, '.data'),
      },
      logs.installer,
    );
    assertCommandSucceeded(installResult, 'Installer', logs.installer);
    await assertFileExists(join(workspace, 'nx.json'), 'Installer did not create the nexus Nx workspace.');
    await assertFileExists(
      join(workspace, 'openspec/schemas/nx-clean-architecture/schema.yaml'),
      'Installer did not install the nx-clean-architecture schema.',
    );
    await assertFileExists(
      join(workspace, '.agents/skills/openspec-apply-change/SKILL.md'),
      'OpenSpec installer did not install openspec-apply-change. Check skills.sh access and installer.log.',
    );

    const product = await readFile(productPath, 'utf8');
    await mkdir(join(workspace, '.e2e'), { recursive: true });
    await writeFile(join(workspace, '.e2e/product.md'), product);
    await writeFile(join(workspace, '.e2e/task-journal.json'), '[]\n');
    await appendGitignore(workspace, '.e2e/');

    console.log('Creating the OpenSpec change and copying its committed artifacts...');
    const newChange = await runCommand(
      'openspec',
      ['new', 'change', changeId, '--schema', 'nx-clean-architecture', '--json'],
      workspace,
      process.env,
      logs.newChange,
    );
    assertCommandSucceeded(newChange, 'OpenSpec change creation', logs.newChange);

    const changeDirectory = join(workspace, `openspec/changes/${changeId}`);
    const schemaBin = join(workspace, 'openspec/schemas/nx-clean-architecture/bin');
    const copiedFiles = await copyFixtureDirectory(changeFixturePath, changeDirectory);
    await writeFile(logs.fixtureCopy, `${copiedFiles.join('\n')}\n`);
    for (const file of requiredFixtureFiles) {
      await assertFileExists(join(changeDirectory, file), `Committed OpenSpec fixture is missing ${file}.`);
    }
    const tasksPath = join(workspace, `openspec/changes/${changeId}/tasks.md`);
    tasksMarkdown = await readFile(tasksPath, 'utf8');
    await assertNoAgentApproval(workspace, changeId, 'implementation-approval.md');
    const scopeApproval = await loadCommittedApproval(workspace, changeId, 'scope-approval.md', [
      'proposal.md',
      'impact.md',
    ]);
    const fixtureDigests = await snapshotFixtureFiles(changeDirectory);
    await validateArtifactFixture(workspace, changeId, artifactsRoot);
    artifactPreparationExitCode = 0;
    console.log(`Using committed scope approval from ${scopeApproval.approver}.`);
    await assertApprovalIntegrity(workspace, changeId, [scopeApproval]);

    console.log('Displaying the committed implementation plan for explicit human approval.');
    const implementationApproval = await showAndApprove(
      'implementation plan',
      workspace,
      ['design.md', 'verification.md', 'tasks.md'],
      'I explicitly approve this implementation plan. Type APPROVE to record the approval and continue.',
      'implementation-approval.md',
      'Plan',
      'Design, verification plan, and tasks for the approved NEXUS product scope.',
      artifactsRoot,
    );

    await assertApprovalIntegrity(workspace, changeId, [scopeApproval, implementationApproval]);
    await validateReadyChange(workspace, changeId, artifactsRoot);

    console.log('Running the installed openspec-apply-change skill for every task.');
    const apply = await runOpenCode(
      workspace,
      [
        `@openspec-apply-change Use change "${changeId}".`,
        'Implement every pending task in order and continue until all tasks are complete or a real blocker prevents progress.',
        'Follow the schema apply instructions and task-specific skills. Run and record actual verification before checking off a task.',
        'After each task, update .e2e/task-journal.json with an entry containing taskId, status (completed/failed/blocked), whatWentWrong, and skillCorrection. Be evidence-based; use "No issue reported" and "No correction indicated" when appropriate.',
        'For a failed or blocked task, provide a concrete diagnosis and a specific instruction that should be added to openspec-apply-change to prevent recurrence. Do not edit the skill itself.',
        'Update openspec/changes/' + changeId + '/verification.md as each task completes: set a VER-NNN Status to PASSED only after executing its Procedure and recording the actual command in Executed and observed evidence in Observed. Update ### Final outcome to match the executed evidence. Do not mark a check PASSED when it was not run.',
      ].join('\n'),
      logs.apply,
    );
    applyExitCode = apply.code;
    await assertApprovalIntegrity(workspace, changeId, [scopeApproval, implementationApproval]);
    await assertFixtureIntegrity(changeDirectory, fixtureDigests);

    tasksMarkdown = await readFile(tasksPath, 'utf8');
    journal = parseTaskJournal(await readJson(join(workspace, '.e2e/task-journal.json')));
    const verificationCheckLog = join(artifactsRoot, 'verification-check.log');
    const verificationCheck = await runCommand(
      'node',
      [join(schemaBin, 'check-change.mjs'), '--change', changeId, '--for', 'archive'],
      workspace,
      process.env,
      verificationCheckLog,
    );
    const verificationMarkdown = await readFile(join(changeDirectory, 'verification.md'), 'utf8');
    const report = buildReport({
      runId,
      workspacePath: workspace,
      artifactPreparationExitCode,
      applyExitCode,
      tasksMarkdown,
      journal,
      verificationMarkdown,
      failure: apply.code === 0 ? undefined : `Apply agent exited with code ${apply.code}; inspect ${logs.apply}.`,
    });
    await writeFile(join(artifactsRoot, 'REPORT.md'), report);
    console.log(`\n${report}\n`);
    if (apply.code !== 0) {
      throw new Error(`Apply did not finish successfully. See ${join(artifactsRoot, 'REPORT.md')}.`);
    }
    const remaining = parseTasks(tasksMarkdown).filter(task => !task.completed).length;
    if (remaining > 0) {
      throw new Error(`${remaining} task(s) remain incomplete. See ${join(artifactsRoot, 'REPORT.md')}.`);
    }
    assertCommandSucceeded(verificationCheck, 'Schema verification check', verificationCheckLog);
    console.log(`NEXUS e2e passed. Full workspace and report are preserved at ${artifactsRoot}.`);
  } catch (error) {
    failure = error instanceof Error ? error.message : String(error);
    try {
      tasksMarkdown ||= await readFile(join(workspace, `openspec/changes/${changeId}/tasks.md`), 'utf8');
    } catch {
      // Fixture preparation may have stopped before tasks.md was copied.
    }
    try {
      journal = parseTaskJournal(await readJson(join(workspace, '.e2e/task-journal.json')));
    } catch {
      // Keep an empty journal when planning or installation stopped early.
    }
    await writeFile(
      join(artifactsRoot, 'REPORT.md'),
      buildReport({
        runId,
        workspacePath: workspace,
        artifactPreparationExitCode,
        applyExitCode,
        tasksMarkdown,
        journal,
        failure,
      }),
    );
    console.error(`\nNEXUS e2e stopped: ${failure}`);
    console.error(`Partial output and REPORT.md are preserved at ${artifactsRoot}`);
    process.exitCode = 1;
  }
}

async function runOpenCode(cwd: string, prompt: string, logPath: string): Promise<CommandResult> {
  const args = ['run', '--standalone', '--auto', '--format', 'json', '--agent', 'build', '--title', `NEXUS e2e: ${changeId}`];
  if (model) args.push('--model', model);
  args.push(prompt);
  return runCommand('opencode', args, cwd, process.env, logPath);
}

async function runCommand(
  command: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
  logPath: string,
): Promise<CommandResult> {
  await mkdir(dirname(logPath), { recursive: true });
  const log = createWriteStream(logPath, { flags: 'a' });
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let standardOutput = '';
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
    }, timeoutMs);

    const collect = (chunk: Buffer, isStdout: boolean) => {
      const text = chunk.toString();
      if (isStdout && standardOutput.length < 64_000) {
        standardOutput += text.slice(0, 64_000 - standardOutput.length);
      }
      log.write(text);
    };
    child.stdout?.on('data', (chunk: Buffer) => collect(chunk, true));
    child.stderr?.on('data', (chunk: Buffer) => collect(chunk, false));
    child.on('error', error => {
      clearTimeout(timeout);
      log.end();
      rejectPromise(error);
    });
    child.on('close', code => {
      clearTimeout(timeout);
      log.end();
      resolvePromise({
        code: timedOut ? 124 : code ?? 1,
        stdout: standardOutput,
      });
    });
  });
}

async function showAndApprove(
  approvalType: string,
  workspace: string,
  artifactNames: string[],
  prompt: string,
  approvalFilename: string,
  summaryHeading: string,
  summary: string,
  artifactsRoot: string,
): Promise<HumanApproval> {
  const changeDirectory = join(workspace, `openspec/changes/${changeId}`);
  const artifactDigests: Record<string, string> = {};
  console.log(`\n--- NEXUS ${approvalType} approval ---`);
  for (const name of artifactNames) {
    console.log(`\n### ${name}\n`);
    const content = await readFile(join(changeDirectory, name), 'utf8');
    artifactDigests[name] = approvalArtifactDigest(name, content);
    console.log(content);
  }
  const readline = createInterface({ input: stdin, output: stdout });
  let answer: string;
  try {
    answer = await readline.question(`\n${prompt}\n> `);
  } finally {
    readline.close();
  }
  if (answer.trim() !== 'APPROVE') {
    throw new Error(`Human ${approvalType} approval was not granted; no approval file was written.`);
  }

  const login = await getGitHubLogin(workspace, artifactsRoot);
  const date = new Date().toISOString().slice(0, 10);
  const approval = [
    `# ${approvalType === 'scope' ? 'Scope' : 'Implementation'} Approval`,
    '',
    '## Decision',
    'approved',
    '',
    '## Approved by',
    login,
    '',
    `## ${summaryHeading}`,
    summary,
    '',
    '## Date',
    date,
    '',
    '## Renewal',
    '',
  ].join('\n');
  await writeFile(join(changeDirectory, approvalFilename), approval);
  console.log(`Recorded human approval from ${login}.`);
  return {
    approver: login,
    artifactDigests,
    approvalDigest: digest(approval),
    approvalFilename,
  };
}

async function getGitHubLogin(cwd: string, artifactsRoot: string): Promise<string> {
  const result = await runCommand('gh', ['api', 'user', '--jq', '.login'], cwd, process.env, join(artifactsRoot, 'gh-login.log'));
  const login = result.stdout.trim();
  if (result.code !== 0 || !login) {
    throw new Error('Could not resolve a human GitHub login with `gh api user --jq .login`; authenticate gh and rerun.');
  }
  return login;
}

async function loadCommittedApproval(
  workspace: string,
  change: string,
  approvalFilename: string,
  artifactNames: string[],
): Promise<HumanApproval> {
  const changeDirectory = join(workspace, `openspec/changes/${change}`);
  const approvalText = await readFile(join(changeDirectory, approvalFilename), 'utf8');
  if (!/^## Decision\r?\napproved\r?$/m.test(approvalText)) {
    throw new Error(`${approvalFilename} must record an approved human decision.`);
  }
  const approver = approvalText.match(/^## Approved by\n([^\r\n]+)$/m)?.[1]?.trim();
  if (!approver || /^(agent|assistant|cursor|auto|bot)\b/i.test(approver)) {
    throw new Error(`${approvalFilename} must name a human approver.`);
  }
  const artifactDigests: Record<string, string> = {};
  for (const filename of artifactNames) {
    artifactDigests[filename] = approvalArtifactDigest(filename, await readFile(join(changeDirectory, filename), 'utf8'));
  }
  return {
    approver,
    artifactDigests,
    approvalDigest: digest(approvalText),
    approvalFilename,
  };
}

async function validateArtifactFixture(workspace: string, change: string, artifactsRoot: string): Promise<void> {
  const validateLog = join(artifactsRoot, 'fixture-validation.log');
  const validation = await runCommand(
    'openspec',
    ['validate', change, '--strict'],
    workspace,
    process.env,
    validateLog,
  );
  assertCommandSucceeded(validation, 'OpenSpec fixture validation', validateLog);

  const taskCheckLog = join(artifactsRoot, 'task-check.log');
  const taskCheck = await runCommand(
    'node',
    [join(workspace, 'openspec/schemas/nx-clean-architecture/bin/check-tasks.mjs'), '--change', change],
    workspace,
    process.env,
    taskCheckLog,
  );
  assertCommandSucceeded(taskCheck, 'Schema task check', taskCheckLog);
}

async function validateReadyChange(workspace: string, change: string, artifactsRoot: string): Promise<void> {
  const schemaBin = join(workspace, 'openspec/schemas/nx-clean-architecture/bin');
  const changeCheckLog = join(artifactsRoot, 'change-check.log');
  const changeCheck = await runCommand(
    'node',
    [join(schemaBin, 'check-change.mjs'), '--change', change],
    workspace,
    process.env,
    changeCheckLog,
  );
  assertCommandSucceeded(changeCheck, 'Schema change check', changeCheckLog);

  const taskCheckLog = join(artifactsRoot, 'task-check.log');
  const taskCheck = await runCommand(
    'node',
    [join(schemaBin, 'check-tasks.mjs'), '--change', change],
    workspace,
    process.env,
    taskCheckLog,
  );
  assertCommandSucceeded(taskCheck, 'Schema task check', taskCheckLog);
}

async function assertNoAgentApproval(workspace: string, change: string, filename: string): Promise<void> {
  try {
    await access(join(workspace, `openspec/changes/${change}/${filename}`));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    throw error;
  }
  throw new Error(`The committed fixture already contains ${filename}; a human must approve this plan in the current run.`);
}

async function assertApprovalIntegrity(
  workspace: string,
  change: string,
  approvals: HumanApproval[],
): Promise<void> {
  const changeDirectory = join(workspace, `openspec/changes/${change}`);
  for (const approval of approvals) {
    for (const [filename, expectedDigest] of Object.entries(approval.artifactDigests)) {
      const currentDigest = approvalArtifactDigest(filename, await readFile(join(changeDirectory, filename), 'utf8'));
      if (currentDigest !== expectedDigest) {
        throw new Error(`${filename} changed after human approval; the approval must be renewed.`);
      }
    }

    const approvalText = await readFile(join(changeDirectory, approval.approvalFilename), 'utf8');
    if (digest(approvalText) !== approval.approvalDigest || !/^## Decision\r?\napproved\r?$/m.test(approvalText)) {
      throw new Error(`${approval.approvalFilename} no longer records the human-approved decision.`);
    }
    const approver = approvalText.match(/^## Approved by\n([^\r\n]+)$/m)?.[1]?.trim();
    if (approver !== approval.approver) {
      throw new Error(`${approval.approvalFilename} approver changed after human approval.`);
    }
  }
}

async function assertFixtureIntegrity(changeDirectory: string, expected: Record<string, string>): Promise<void> {
  const actual = await snapshotFixtureFiles(changeDirectory);
  const expectedPaths = Object.keys(expected).sort();
  const actualPaths = Object.keys(actual).sort();
  if (expectedPaths.join('\n') !== actualPaths.join('\n')) {
    throw new Error('Committed OpenSpec fixture files changed during apply.');
  }
  for (const path of expectedPaths) {
    if (actual[path] !== expected[path]) {
      throw new Error(`${path} changed during apply; committed OpenSpec scope/spec/design artifacts are immutable.`);
    }
  }
}

function approvalArtifactDigest(filename: string, content: string): string {
  return digest(normalizeApprovedArtifact(filename, content));
}

async function assertFileExists(path: string, message: string): Promise<void> {
  try {
    await access(path);
  } catch {
    throw new Error(message);
  }
}

async function appendGitignore(workspace: string, entry: string): Promise<void> {
  const path = join(workspace, '.gitignore');
  let current = '';
  try {
    current = await readFile(path, 'utf8');
  } catch {
    // The installer may not have created a root .gitignore.
  }
  if (!current.split(/\r?\n/).includes(entry)) {
    await writeFile(path, `${current}${current && !current.endsWith('\n') ? '\n' : ''}${entry}\n`);
  }
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8')) as unknown;
}

function assertCommandSucceeded(result: CommandResult, label: string, logPath: string): void {
  if (result.code !== 0) {
    throw new Error(`${label} exited with code ${result.code}; inspect ${logPath}.`);
  }
}

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function printHelp(): void {
  console.log([
    'NEXUS agentic e2e',
    '',
    'Run with: pnpm e2e:nexus',
    'Optional environment:',
    '  NEXUS_E2E_MODEL=provider/model    OpenCode model override',
    '  NEXUS_E2E_TIMEOUT_MS=10800000     Per-command timeout (default: 3 hours)',
    '',
    'The run creates a fresh nexus workspace under e2e/.artifacts, copies the committed change fixture,',
    'requests implementation approval, invokes openspec-apply-change with --auto, and preserves REPORT.md.',
    'OpenCode is not OS-sandboxed; use a trusted model and review the plan before approval.',
  ].join('\n'));
}

void main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
