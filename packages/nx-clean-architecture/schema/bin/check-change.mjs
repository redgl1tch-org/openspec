#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const change = value('--change');
const forArchive = args.includes('--for') && value('--for') === 'archive';
if (!change) {
  fail('Usage: check-change.mjs --change <id> [--for archive]');
}

const dir = join('openspec/changes', change);
if (!existsSync(dir)) fail(`Missing change directory: ${dir}`);

const issues = [];
checkApproval('scope-approval.md', 'Scope', forArchive);
checkApproval('implementation-approval.md', 'Plan', forArchive);
if (forArchive) checkVerification();

if (issues.length) {
  for (const issue of issues) console.error(issue);
  process.exit(1);
}

function value(flag) {
  const index = args.indexOf(flag);
  return index === -1 ? '' : args[index + 1] ?? '';
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function section(text, heading) {
  const match = text.match(new RegExp(`^## ${heading}\\n([\\s\\S]*?)(?=^## |$)`, 'm'));
  return (match?.[1] ?? '').replace(/<!--[\s\S]*?-->/g, '').trim();
}

function verificationResults(text) {
  const start = text.search(/^## Verification Results\s*$/m);
  if (start === -1) return '';
  const from = text.indexOf('\n', start);
  if (from === -1) return '';
  const rest = text.slice(from + 1);
  const next = rest.search(/^## /m);
  return (next === -1 ? rest : rest.slice(0, next)).replace(/<!--[\s\S]*?-->/g, '').trim();
}

function checkApproval(file, summaryHeading, required) {
  const path = join(dir, file);
  if (!existsSync(path)) {
    if (required) issues.push(`${file}: missing`);
    return;
  }
  const text = readFileSync(path, 'utf8');
  const decision = section(text, 'Decision');
  const approver = section(text, 'Approved by');
  const summary = section(text, summaryHeading);
  const date = section(text, 'Date');
  if (decision !== 'approved') issues.push(`${file}: Decision must be approved`);
  if (!approver) issues.push(`${file}: Approved by is empty`);
  if (/^(agent|assistant|cursor|auto|bot)\b/i.test(approver)) {
    issues.push(`${file}: Approved by must be a human`);
  }
  if (!summary) issues.push(`${file}: ${summaryHeading} is empty`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) issues.push(`${file}: Date must be YYYY-MM-DD`);
}

function checkVerification() {
  const path = join(dir, 'verification.md');
  if (!existsSync(path)) {
    issues.push('verification.md: missing');
    return;
  }
  const text = readFileSync(path, 'utf8');
  const results = verificationResults(text);
  if (!results) {
    issues.push('verification.md: Verification Results missing');
    return;
  }

  const plannedIds = [...text.matchAll(/^### (VER-\d+)\b/gm)].map(match => match[1]);
  const resultBlocks = [...results.matchAll(/### (VER-\d+) result\s*\n([\s\S]*?)(?=### |$)/g)];
  if (!resultBlocks.length) {
    const compact = [...results.matchAll(/^- (VER-\d+):\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/gm)];
    if (!compact.length) {
      issues.push('verification.md: no result statuses');
      return;
    }
    const seenCompact = new Set();
    for (const match of compact) {
      const id = match[1];
      const status = match[2];
      seenCompact.add(id);
      if (status === 'PENDING' || status === 'BLOCKED' || status === 'FAILED') {
        issues.push(`verification.md: ${id} is ${status}`);
      }
      if (status === 'PASSED') {
        issues.push(`verification.md: ${id} PASSED requires a block result with Executed and Observed evidence`);
      }
    }
    for (const id of plannedIds) {
      if (!seenCompact.has(id)) issues.push(`verification.md: ${id} has no result`);
    }
    return;
  }

  const seen = new Set();
  const statuses = new Map();
  for (const match of resultBlocks) {
    const id = match[1];
    seen.add(id);
    const block = match[2];
    const statusMatch = block.match(/^- Status:\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/m);
    if (!statusMatch) {
      issues.push(`verification.md: ${id} has no Status`);
      continue;
    }
    const status = statusMatch[1];
    statuses.set(id, status);
    if (status === 'PENDING' || status === 'BLOCKED' || status === 'FAILED') {
      issues.push(`verification.md: ${id} is ${status}`);
    }
    if (status === 'PASSED') {
      const executed = (block.match(/^- Executed:\s*(.*)$/m)?.[1] ?? '').trim();
      const observed = (block.match(/^- Observed:\s*(.*)$/m)?.[1] ?? '').trim();
      if (!executed || executed.startsWith('<!--')) issues.push(`verification.md: ${id} PASSED without executed command`);
      if (!observed || observed.startsWith('<!--')) issues.push(`verification.md: ${id} PASSED without observed evidence`);
      if (hasUnexecutedEvidence(executed, 'executed') || hasUnexecutedEvidence(observed, 'observed')) {
        issues.push(`verification.md: ${id} PASSED with unexecuted or absent evidence`);
      }
    }
    if (status === 'NOT_APPLICABLE') {
      const deviations = (block.match(/^- Deviations:\s*(.*)$/m)?.[1] ?? '').trim();
      if (!deviations || deviations.startsWith('<!--')) issues.push(`verification.md: ${id} NOT_APPLICABLE needs a reason`);
    }
  }
  for (const id of plannedIds) {
    if (!seen.has(id)) issues.push(`verification.md: ${id} has no result`);
  }

  const finalOutcome = finalOutcomeText(results);
  if (/\bPASSED\b/i.test(finalOutcome)) {
    const nonPassing = [...statuses.entries()].filter(([, status]) => status !== 'PASSED');
    if (nonPassing.length) {
      issues.push(`verification.md: Final outcome claims PASSED but ${nonPassing.map(([id]) => id).join(', ')} is not PASSED`);
    }
  }
}


function hasUnexecutedEvidence(value, field = 'observed') {
  const common = /\bnot\s+(run|executed)\b|unexecuted|no product implementation exists|does not exist|not implemented/i.test(value);
  if (field === 'executed') {
    return common || /\bpending\b/i.test(value);
  }
  return common;
}

function finalOutcomeText(results) {
  const match = results.match(/### Final outcome\s*\n([\s\S]*?)(?=### |$)/);
  return (match?.[1] ?? '').trim();
}
