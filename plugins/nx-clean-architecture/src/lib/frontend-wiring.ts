import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { camel, classify } from './names.js';
import { appRoot, moduleRoot } from './frontend.js';

export function writeModuleShell(tree: Tree, app: string, moduleName: string): void {
  const root = moduleRoot(app, moduleName);
  const symbol = classify(moduleName);
  tree.write(
    joinPathFragments(root, `provide-${moduleName}.ts`),
    `import { makeEnvironmentProviders } from '@angular/core';

export function provide${symbol}() {
  return makeEnvironmentProviders([]);
}
`
  );
  tree.write(joinPathFragments(root, 'index.ts'), `export { provide${symbol} } from './provide-${moduleName}';\n`);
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
  const current = tree.read(path, 'utf8') ?? '';
  if (current.includes(providerLiteral)) {
    return;
  }
  if (current.includes('makeEnvironmentProviders([])')) {
    tree.write(path, current.replace('makeEnvironmentProviders([])', `makeEnvironmentProviders([\n    ${providerLiteral},\n  ])`));
    return;
  }
  tree.write(path, current.replace('makeEnvironmentProviders([', `makeEnvironmentProviders([\n    ${providerLiteral},`));
}

export function ensureProvideImport(tree: Tree, app: string, moduleName: string, statement: string): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`);
  const current = tree.read(path, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(path, `${statement}\n${current}`);
  }
}

export function wireUseCase(
  tree: Tree,
  options: { app: string; moduleName: string; name: string; repository: string; kind: 'cmd' | 'qry' }
): void {
  const className = `${classify(options.name)}${options.kind === 'cmd' ? 'Command' : 'Query'}`;
  const repo = `${classify(options.repository)}Repository`;
  const folder = `./application/${options.name}/${options.name}.${options.kind}`;
  ensureProvideImport(tree, options.app, options.moduleName, `import { ${className} } from '${folder}';`);
  ensureProvideImport(tree, options.app, options.moduleName, `import { ${repo} } from './domain/${options.repository}.repository';`);
  addProvider(
    tree,
    options.app,
    options.moduleName,
    `{ provide: ${className}, useFactory: (${camel(options.repository)}s: ${repo}) => new ${className}(${camel(options.repository)}s), deps: [${repo}] }`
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

export function renderFacade(moduleName: string, useCases: Array<{ name: string; kind: 'cmd' | 'qry' }>): string {
  const facade = `${classify(moduleName)}Facade`;
  const imports = useCases
    .map(useCase => {
      const className = `${classify(useCase.name)}${useCase.kind === 'cmd' ? 'Command' : 'Query'}`;
      return `import { ${className} } from '../../application/${useCase.name}/${useCase.name}.${useCase.kind}';`;
    })
    .join('\n');
  const fields = useCases
    .map(useCase => {
      const className = `${classify(useCase.name)}${useCase.kind === 'cmd' ? 'Command' : 'Query'}`;
      return `  private readonly ${camel(useCase.name)} = inject(${className});`;
    })
    .join('\n');
  const actions = useCases
    .map(
      useCase =>
        `  async ${camel(useCase.name)}(): Promise<void> {\n    throw new Error('${facade}.${camel(useCase.name)} is not implemented');\n  }`
    )
    .join('\n\n');
  return `import { inject, Injectable, signal } from '@angular/core';
${imports}

@Injectable()
export class ${facade} {
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');
  readonly status = this.statusState.asReadonly();
${fields}

${actions}
}
`;
}

export function wireUseCaseIntoFacade(
  tree: Tree,
  app: string,
  moduleName: string,
  _name: string,
  _kind: 'cmd' | 'qry'
): void {
  const path = joinPathFragments(moduleRoot(app, moduleName), 'infrastructure/state', `${moduleName}.facade.ts`);
  if (!tree.exists(path)) {
    return;
  }
  tree.write(path, renderFacade(moduleName, listUseCases(tree, app, moduleName)));
}

export function addAppRoute(tree: Tree, app: string, page: string, moduleName?: string): void {
  const path = joinPathFragments(appRoot(app), 'src/app/app.routes.ts');
  const current = tree.read(path, 'utf8') ?? '';
  if (!current.includes('export const appRoutes')) {
    throw new Error(`${path} is missing export const appRoutes`);
  }
  if (current.includes(`path: '${page}'`)) {
    throw new Error(`Route ${page} already exists`);
  }
  const load = `loadComponent: () => import('./pages/${page}/${page}.page').then(m => m.${classify(page)}Page)`;
  const providers = moduleName ? `, providers: [provide${classify(moduleName)}()]` : '';
  const route = `{ path: '${page}', ${load}${providers} }`;
  let next = current;
  if (moduleName) {
    next = `import { provide${classify(moduleName)} } from './modules/${moduleName}';\n${next}`;
  }
  if (next.includes('export const appRoutes = [];') || next.includes('export const appRoutes: Route[] = [];')) {
    next = next.replace(/export const appRoutes(?:: Route\[\])? = \[\];/, `export const appRoutes = [\n  ${route},\n];`);
  } else {
    next = next.replace(/export const appRoutes(?:: Route\[\])? = \[/, `export const appRoutes = [\n  ${route},`);
  }
  tree.write(path, next);
}

