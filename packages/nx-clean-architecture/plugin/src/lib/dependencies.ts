import { installPackagesTask, joinPathFragments, updateJson } from '@nx/devkit';
import type { GeneratorCallback, Tree } from '@nx/devkit';

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
};

const DEFAULT_NEST_MAJOR = 12;
const DEFAULT_ANGULAR_MAJOR = 22;

function readPackageJson(tree: Tree, path: string): PackageJson | undefined {
  if (!tree.exists(path)) return undefined;
  const source = tree.read(path, 'utf8');
  if (!source) return undefined;
  try {
    return JSON.parse(source) as PackageJson;
  } catch {
    return undefined;
  }
}

function packagePaths(projectRoot?: string): string[] {
  return projectRoot ? ['package.json', joinPathFragments(projectRoot, 'package.json')] : ['package.json'];
}

function declaredVersion(tree: Tree, packageName: string, projectRoot?: string): string | undefined {
  for (const path of packagePaths(projectRoot)) {
    const pkg = readPackageJson(tree, path);
    const version = pkg?.dependencies?.[packageName] ?? pkg?.devDependencies?.[packageName];
    if (version) return version;
  }
  return undefined;
}

function majorOf(version: string | undefined): number | undefined {
  const match = version?.match(/(\d+)/);
  return match ? Number(match[1]) : undefined;
}

export function nestMajorVersion(tree: Tree, projectRoot?: string): number {
  return (
    majorOf(declaredVersion(tree, '@nestjs/core', projectRoot)) ??
    majorOf(declaredVersion(tree, '@nestjs/common', projectRoot)) ??
    DEFAULT_NEST_MAJOR
  );
}

/**
 * Returns a range compatible with the Nest major version declared in the
 * workspace. Most official @nestjs packages track the Nest major, while
 * @nestjs/config, @nestjs/schedule and nestjs-pino had different major lines
 * before Nest 12.
 */
export function nestPackageRange(tree: Tree, packageName: string, projectRoot?: string): string {
  const major = nestMajorVersion(tree, projectRoot);
  if (packageName === 'nestjs-pino') {
    return major >= 12 ? '^5.0.0' : '^4.0.0';
  }
  if (major >= 12) {
    return `^${major}.0.0`;
  }
  if (packageName === '@nestjs/config') {
    return '^4.0.0';
  }
  if (packageName === '@nestjs/schedule') {
    return '^6.0.0';
  }
  return `^${major}.0.0`;
}

export function angularMajorVersion(tree: Tree): number {
  return majorOf(declaredVersion(tree, '@angular/core')) ?? DEFAULT_ANGULAR_MAJOR;
}

export function angularPackageRange(tree: Tree, packageName: string): string {
  const declared = declaredVersion(tree, packageName);
  const major = majorOf(declared ?? declaredVersion(tree, '@angular/core')) ?? DEFAULT_ANGULAR_MAJOR;
  const keepRange = declared && /^[~^]/.test(declared) ? declared : `^${major}.0.0`;
  return keepRange;
}

export function angularMajorRange(tree: Tree, packageName = '@angular/core'): string {
  return `^${angularMajorVersion(tree)}.0.0`;
}

function mergeDependencies(
  tree: Tree,
  path: string,
  dependencies: Record<string, string>,
  devDependencies: Record<string, string>
): boolean {
  if (!tree.exists(path)) return false;
  let changed = false;
  updateJson(tree, path, (json: PackageJson) => {
    for (const [packageName, version] of Object.entries(dependencies)) {
      const deps = json.dependencies ?? {};
      const devDeps = json.devDependencies ?? {};
      if (!deps[packageName] && !devDeps[packageName]) {
        json.dependencies = { ...deps, [packageName]: version };
        changed = true;
      }
    }
    for (const [packageName, version] of Object.entries(devDependencies)) {
      const deps = json.dependencies ?? {};
      const devDeps = json.devDependencies ?? {};
      if (!deps[packageName] && !devDeps[packageName]) {
        json.devDependencies = { ...devDeps, [packageName]: version };
        changed = true;
      }
    }
    return json;
  });
  return changed;
}

/**
 * Adds dependencies to the workspace root package.json and, when present, to
 * the project-level package.json used by Nx 24 Nest applications.
 */
export function addDependenciesToProject(
  tree: Tree,
  projectRoot: string | undefined,
  dependencies: Record<string, string>,
  devDependencies: Record<string, string> = {}
): GeneratorCallback {
  let changed = mergeDependencies(tree, 'package.json', dependencies, devDependencies);
  if (projectRoot) {
    const projectPackage = joinPathFragments(projectRoot, 'package.json');
    if (mergeDependencies(tree, projectPackage, dependencies, devDependencies)) {
      changed = true;
    }
  }
  return changed ? () => installPackagesTask(tree) : () => {};
}

export function addWorkspaceDependency(
  tree: Tree,
  packageName: string,
  projectRootOrPaths: string | string[] = ['package.json']
): boolean {
  const paths = Array.isArray(projectRootOrPaths)
    ? projectRootOrPaths
    : ['package.json', joinPathFragments(projectRootOrPaths, 'package.json')];
  let changed = false;
  for (const path of paths) {
    changed = mergeDependencies(tree, path, { [packageName]: 'workspace:*' }, {}) || changed;
  }
  return changed;
}

export function addResultPackageDependency(
  tree: Tree,
  packageName: string,
  projectRoot?: string
): GeneratorCallback {
  let changed = addWorkspaceDependency(tree, packageName, projectRoot);
  if (ensurePnpmWorkspaceGlob(tree, 'packages/shared/*')) {
    changed = true;
  }
  return changed ? () => installPackagesTask(tree) : () => {};
}

export function ensurePnpmWorkspaceGlob(tree: Tree, glob: string): boolean {
  const path = 'pnpm-workspace.yaml';
  if (!tree.exists(path)) return false;
  const current = tree.read(path, 'utf8') ?? '';
  const escaped = glob.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`^\\s*-\\s*['"]?${escaped}['"]?\\s*$`, 'm').test(current)) return false;

  const lines = current.split('\n');
  const packagesIndex = lines.findIndex(line => /^packages:\s*$/.test(line));
  if (packagesIndex === -1) {
    const prefix = current.length === 0 || current.endsWith('\n') ? current : `${current}\n`;
    tree.write(path, `${prefix}packages:\n  - '${glob}'\n`);
    return true;
  }
  let insertAt = packagesIndex + 1;
  for (let index = packagesIndex + 1; index < lines.length; index += 1) {
    const line = lines[index]!;
    if (/^\s+-\s+/.test(line)) {
      insertAt = index + 1;
      continue;
    }
    if (/^\s*$/.test(line)) continue;
    break;
  }
  lines.splice(insertAt, 0, `  - '${glob}'`);
  tree.write(path, lines.join('\n'));
  return true;
}
