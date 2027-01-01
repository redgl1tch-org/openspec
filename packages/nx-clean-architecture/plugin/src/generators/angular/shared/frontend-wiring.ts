import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { camel, classify } from '../../../lib/names.js';
import { appRoot, moduleRoot } from './frontend.js';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';
import {
  appendCallArrayElement,
  appendVariableArrayElement,
  arrayHasStringProperty,
  ensureClassMember,
  ensureNamedImport,
} from '../../../lib/typescript-edits.js';

function snippet(relativePath: string, data: Record<string, unknown> = {}): string {
  return renderTemplate(libTemplate(relativePath), data).replace(/\n$/, '');
}

export function frontendSnippet(relativePath: string, data: Record<string, unknown> = {}): string {
  return snippet(`frontend/${relativePath}`, data);
}

export function writeModuleShell(tree: Tree, app: string, moduleName: string): void {
  const root = moduleRoot(app, moduleName);
  const symbol = classify(moduleName);
  tree.write(
    joinPathFragments(root, `provide-${moduleName}.ts`),
    renderTemplate(libTemplate('frontend/provide-module.ts'), { symbol })
  );
  tree.write(joinPathFragments(root, 'index.ts'), renderTemplate(libTemplate('frontend/index.ts'), { symbol, moduleName }));
}

export function exportFromIndex(tree: Tree, app: string, moduleName: string, statement: string): void {
  const index = joinPathFragments(moduleRoot(app, moduleName), 'index.ts');
  const current = tree.read(index, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(index, `${current}${statement}\n`);
  }
}

export function addProvider(tree: Tree, app: string, moduleName: string, providerLiteral: string): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  const current = tree.read(path, 'utf8') ?? '';
  tree.write(path, appendCallArrayElement(current, 'makeEnvironmentProviders', providerLiteral, path));
}

export function ensureProvideImport(tree: Tree, app: string, moduleName: string, statement: string): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  const current = tree.read(path, 'utf8') ?? '';
  const parsed = statement.match(/^\s*import\s+\{\s*([A-Za-z_$][\w$]*)\s*\}\s+from\s+(['"])(.+)\2\s*;?\s*$/);
  if (!parsed) throw new Error(`Unsupported import statement for ${path}`);
  tree.write(path, ensureNamedImport(current, parsed[1]!, parsed[3]!, path));
}

export function wireUseCase(
  tree: Tree,
  options: { app: string; moduleName: string; name: string; repository: string; kind: 'cmd' | 'qry' }
): void {
  const className = `${classify(options.name)}${options.kind === 'cmd' ? 'Command' : 'Query'}`;
  const repo = `${classify(options.repository)}Repository`;
  const folder = `./application/${options.name}/${options.name}.${options.kind}`;
  ensureProvideImport(tree, options.app, options.moduleName, frontendSnippet('named-import.ts', { symbol: className, from: folder }));
  ensureProvideImport(
    tree,
    options.app,
    options.moduleName,
    frontendSnippet('named-import.ts', { symbol: repo, from: `./domain/${options.repository}.repository` })
  );
  addProvider(
    tree,
    options.app,
    options.moduleName,
    frontendSnippet('use-case.provider.ts', {
      className,
      repositoryCamel: camel(options.repository),
      repositoryClass: repo,
    })
  );
}

export function listUseCases(tree: Tree, app: string, moduleName: string): Array<{ name: string; kind: 'cmd' | 'qry' }> {
  const application = joinPathFragments(moduleRoot(app, moduleName), 'application');
  if (!tree.exists(application)) {
    return [];
  }
  const found: Array<{ name: string; kind: 'cmd' | 'qry' }> = [];
  for (const folder of tree.children(application)) {
    if (tree.exists(joinPathFragments(application, folder, `${folder}.cmd.ts`))) {
      found.push({ name: folder, kind: 'cmd' });
    }
    if (tree.exists(joinPathFragments(application, folder, `${folder}.qry.ts`))) {
      found.push({ name: folder, kind: 'qry' });
    }
  }
  return found;
}

function facadeUseCase(useCase: { name: string; kind: 'cmd' | 'qry' }) {
  const suffix = useCase.kind === 'cmd' ? 'Command' : 'Query';
  const property = camel(useCase.name);
  return {
    name: useCase.name,
    kind: useCase.kind,
    className: `${classify(useCase.name)}${suffix}`,
    property,
    field: `${property}${suffix}`,
  };
}

export function renderFacade(moduleName: string, useCases: Array<{ name: string; kind: 'cmd' | 'qry' }>): string {
  return renderTemplate(libTemplate('frontend/facade.ts'), {
    facade: `${classify(moduleName)}Facade`,
    useCases: useCases.map(facadeUseCase),
  });
}

export function wireUseCaseIntoFacade(
  tree: Tree,
  app: string,
  moduleName: string,
  name: string,
  kind: 'cmd' | 'qry'
): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), 'infrastructure/state', `${moduleName}.facade.ts`);
  if (!tree.exists(path)) {
    return;
  }
  const facade = `${classify(moduleName)}Facade`;
  const useCase = facadeUseCase({ name, kind });
  let source = tree.read(path, 'utf8') ?? '';
  source = ensureNamedImport(source, useCase.className, `../../application/${name}/${name}.${kind}`, path);
  source = ensureNamedImport(source, 'inject', '@angular/core', path);
  source = ensureClassMember(
    source,
    facade,
    useCase.field,
    `private readonly ${useCase.field} = inject(${useCase.className});`,
    path
  );
  source = ensureClassMember(
    source,
    facade,
    useCase.property,
    `async ${useCase.property}(): Promise<void> {\n  throw new Error('${facade}.${useCase.property} is not implemented');\n}`,
    path
  );
  tree.write(path, source);
}

export function addAppRoute(tree: Tree, app: string, page: string, moduleName?: string): void {
  const path = joinPathFragments(appRoot(app), 'src/app/app.routes.ts');
  if (!tree.exists(path)) {
    throw new Error(`${path} is missing export const appRoutes`);
  }
  let next = tree.read(path, 'utf8') ?? '';
  if (!/export\s+const\s+appRoutes\b/.test(next)) {
    throw new Error(`${path} is missing export const appRoutes`);
  }
  if (arrayHasStringProperty(next, 'appRoutes', 'path', page, path)) {
    throw new Error(`Route ${page} already exists`);
  }
  const route = frontendSnippet('route.ts', {
    page,
    pageClass: `${classify(page)}Page`,
    moduleName: moduleName ?? '',
    moduleSymbol: moduleName ? classify(moduleName) : '',
  });
  if (moduleName) {
    next = ensureNamedImport(next, `provide${classify(moduleName)}`, `./modules/${moduleName}`, path);
  }
  const wildcardIndex = next.indexOf("path: '**'");
  if (wildcardIndex !== -1) {
    const lineStart = next.lastIndexOf('\n', wildcardIndex) + 1;
    const indent = next.slice(lineStart, wildcardIndex);
    next = `${next.slice(0, lineStart)}${indent}${route},\n${next.slice(lineStart)}`;
  } else {
    next = appendVariableArrayElement(next, 'appRoutes', route, path);
  }
  tree.write(path, next);
}
