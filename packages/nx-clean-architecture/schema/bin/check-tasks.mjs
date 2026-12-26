#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const change = value('--change');
const fileFlag = value('--file');
const path = fileFlag || (change ? join('openspec/changes', change, 'tasks.md') : '');
if (!path) {
  fail('Usage: check-tasks.mjs --change <id> | --file <tasks.md>');
}
if (!existsSync(path)) fail(`Missing tasks file: ${path}`);

const allowedSkills = new Set([
  'frontend-engineer',
  'backend-engineer',
  'workspace-engineer',
  'art-director',
]);
const issues = [];
const tasks = parseTasks(readFileSync(path, 'utf8'));
if (!tasks.length) issues.push('tasks.md: no tracked TASK-NNN checkboxes');

const ids = new Set();
for (const task of tasks) {
  if (ids.has(task.id)) issues.push(`${task.id}: duplicate ID`);
  ids.add(task.id);
  for (const field of ['generator', 'skill', 'dependsOn', 'writes', 'exclusive', 'verify']) {
    if (task[field] == null) issues.push(`${task.id}: missing ${label(field)}`);
  }
  if (task.generator != null && !task.generator.trim()) {
    issues.push(`${task.id}: missing Generator`);
  } else if (task.generator && !/^none$/i.test(task.generator) &&
    (!/^pnpm nx g @nx-clean-architecture\/plugin:[a-z0-9-]+(?:\s|$)/.test(task.generator) ||
      !/(^|\s)--no-interactive(?:\s|$)/.test(task.generator))) {
    issues.push(`${task.id}: Generator must be none or a pnpm nx g @nx-clean-architecture/plugin:<generator> command with --no-interactive`);
  }
  if (task.skill && !allowedSkills.has(task.skill)) {
    issues.push(`${task.id}: unknown Skill ${task.skill}`);
  }
  if (!task.verify || !task.verify.trim()) {
    issues.push(`${task.id}: Verify is empty`);
  }
}

for (const task of tasks) {
  for (const dep of task.dependsOn ?? []) {
    if (!ids.has(dep)) issues.push(`${task.id}: Depends on unknown ${dep}`);
  }
}

const cycles = findCycles(tasks);
for (const cycle of cycles) issues.push(`cycle: ${cycle.join(' -> ')}`);

const waves = new Map();
for (const task of tasks) {
  if (!waves.has(task.wave)) waves.set(task.wave, []);
  waves.get(task.wave).push(task);
}
const ancestors = ancestorMap(tasks);
for (const [wave, group] of waves) {
  for (let i = 0; i < group.length; i += 1) {
    for (let j = i + 1; j < group.length; j += 1) {
      const left = group[i];
      const right = group[j];
      if (depends(ancestors, left.id, right.id) || depends(ancestors, right.id, left.id)) continue;
      const sharedWrites = overlapPaths(left.writes, right.writes);
      const sharedExclusive = overlap(left.exclusive, right.exclusive);
      if (sharedWrites.length) {
        issues.push(`wave ${wave}: ${left.id} and ${right.id} share Writes ${sharedWrites.join(', ')}`);
      }
      if (sharedExclusive.length) {
        issues.push(`wave ${wave}: ${left.id} and ${right.id} share Exclusive ${sharedExclusive.join(', ')}`);
      }
    }
  }
}

// Warn when a dependency is declared in a later wave than the task.
const waveOrder = [...waves.keys()];
for (const task of tasks) {
  for (const dep of task.dependsOn ?? []) {
    const depTask = tasks.find(t => t.id === dep);
    if (!depTask) continue;
    if (waveOrder.indexOf(task.wave) < waveOrder.indexOf(depTask.wave)) {
      issues.push(`${task.id}: Depends on ${dep}, which is in a later wave`);
    }
  }
}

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

function label(field) {
  return { generator: 'Generator', skill: 'Skill', dependsOn: 'Depends on', writes: 'Writes', exclusive: 'Exclusive', verify: 'Verify' }[field];
}

function parseTasks(text) {
  const lines = text.split(/\r?\n/);
  const tasks = [];
  let wave = 'ungrouped';
  let current = null;

  const flush = () => {
    if (current) tasks.push(current);
    current = null;
  };

  for (const line of lines) {
    if (/^## Workflow follow-up\s*$/.test(line)) {
      flush();
      break;
    }
    const waveMatch = line.match(/^## Wave\s+(\S+)/);
    if (waveMatch) {
      flush();
      wave = waveMatch[1];
      continue;
    }
    if (/^## /.test(line)) {
      flush();
      continue;
    }
    const checkbox = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/);
    if (checkbox) {
      flush();
      const idMatch = checkbox[2].match(/\[(TASK-\d+)\]/);
      if (!idMatch) {
        // Track a placeholder so missing IDs are reported instead of silently ignored.
        current = {
          id: `TASK-MISSING-${tasks.length + 1}`,
          wave,
          generator: null,
          skill: null,
          dependsOn: null,
          writes: null,
          exclusive: null,
          verify: null,
          missingId: true,
        };
        issues.push(`checkbox "${checkbox[2].trim()}" is missing a [TASK-NNN] ID`);
        continue;
      }
      current = {
        id: idMatch[1],
        wave,
        generator: null,
        skill: null,
        dependsOn: null,
        writes: null,
        exclusive: null,
        verify: null,
      };
      continue;
    }
    if (!current) continue;
    if (!line.trim()) {
      flush();
      continue;
    }
    const meta = line.match(/^\s*(Generator|Skill|Depends on|Writes|Exclusive|Verify):\s*(.*)$/);
    if (!meta) continue;
    const raw = meta[2].trim();
    if (meta[1] === 'Generator') current.generator = raw;
    if (meta[1] === 'Skill') current.skill = raw;
    if (meta[1] === 'Depends on') current.dependsOn = splitIds(raw);
    if (meta[1] === 'Writes') current.writes = splitPaths(raw);
    if (meta[1] === 'Exclusive') current.exclusive = splitPaths(raw);
    if (meta[1] === 'Verify') current.verify = raw;
  }
  flush();
  return tasks;
}

function splitIds(raw) {
  if (!raw || /^none$/i.test(raw)) return [];
  return raw.split(',').map(part => part.trim()).filter(Boolean);
}

function splitPaths(raw) {
  if (!raw || /^none$/i.test(raw)) return [];
  return raw.split(',').map(part => part.trim().replace(/^`|`$/g, '')).filter(Boolean);
}

function normalizePath(p) {
  return p.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
}

function pathsOverlap(a, b) {
  const na = normalizePath(a);
  const nb = normalizePath(b);
  if (!na || !nb) return false;
  return na === nb || na.startsWith(nb + '/') || nb.startsWith(na + '/');
}

function overlapPaths(left = [], right = []) {
  const result = [];
  for (const l of left) {
    for (const r of right) {
      if (pathsOverlap(l, r)) result.push(`${l} / ${r}`);
    }
  }
  return result;
}

function overlap(left = [], right = []) {
  const set = new Set(left);
  return right.filter(item => set.has(item));
}

function ancestorMap(tasks) {
  const graph = new Map(tasks.map(task => [task.id, task.dependsOn ?? []]));
  const memo = new Map();
  const walk = id => {
    if (memo.has(id)) return memo.get(id);
    const seen = new Set();
    for (const dep of graph.get(id) ?? []) {
      seen.add(dep);
      for (const ancestor of walk(dep)) seen.add(ancestor);
    }
    memo.set(id, seen);
    return seen;
  };
  for (const id of graph.keys()) walk(id);
  return memo;
}

function depends(ancestors, id, maybeAncestor) {
  return ancestors.get(id)?.has(maybeAncestor) ?? false;
}

function findCycles(tasks) {
  const graph = new Map(tasks.map(task => [task.id, task.dependsOn ?? []]));
  const visiting = new Set();
  const visited = new Set();
  const cycles = [];
  const walk = (id, stack) => {
    if (visiting.has(id)) {
      const start = stack.indexOf(id);
      cycles.push([...stack.slice(start), id]);
      return;
    }
    if (visited.has(id) || !graph.has(id)) return;
    visiting.add(id);
    for (const dep of graph.get(id)) walk(dep, [...stack, id]);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of graph.keys()) walk(id, []);
  return cycles;
}
