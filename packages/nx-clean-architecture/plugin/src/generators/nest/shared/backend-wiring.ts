import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { camel, classify } from '../../../lib/names.js';
import { appModulePath, nestModuleRoot } from '../shared/backend.js';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';
import { appendDecoratorArrayElement, ensureNamedImport } from '../../../lib/typescript-edits.js';

export function backendSnippet(relativePath: string, data: Record<string, unknown> = {}): string {
  return renderTemplate(libTemplate(`backend/${relativePath}`), data).replace(/\n$/, '');
}

export function writeNestModuleShell(tree: Tree, service: string, moduleName: string): void {
  const root = nestModuleRoot(service, moduleName);
  const symbol = `${classify(moduleName)}Module`;
  tree.write(
    joinPathFragments(root, `${moduleName}.module.ts`),
    renderTemplate(libTemplate('backend/module.ts'), { symbol })
  );
  tree.write(
    joinPathFragments(root, 'index.ts'),
    renderTemplate(libTemplate('backend/index.ts'), { symbol, moduleName })
  );
}

export function exportFromNestIndex(tree: Tree, service: string, moduleName: string, statement: string): void {
  const index = joinPathFragments(nestModuleRoot(service, moduleName), 'index.ts');
  const current = tree.read(index, 'utf8') ?? '';
  if (!current.includes(statement)) {
    tree.write(index, `${current}${statement}\n`);
  }
}

function importParts(statement: string): { symbol: string; from: string } {
  const parsed = statement.match(/^\s*import\s+\{\s*([A-Za-z_$][\w$]*)\s*\}\s+from\s+(['"])(.+)\2\s*;?\s*$/);
  if (!parsed) throw new Error(`Unsupported Nest import statement: ${statement}`);
  return { symbol: parsed[1]!, from: parsed[3]! };
}

export function registerNestModule(tree: Tree, service: string, moduleName: string): void {
  const path = appModulePath(tree, service);
  if (!path) throw new Error(`Nest app.module.ts is missing for service ${service}`);
  const symbol = `${classify(moduleName)}Module`;
  const nested = path.endsWith('src/app/app.module.ts');
  const from = nested ? `../modules/${moduleName}` : `./modules/${moduleName}`;
  const current = tree.read(path, 'utf8') ?? '';
  const withImport = ensureNamedImport(current, symbol, from, path);
  tree.write(path, appendDecoratorArrayElement(withImport, 'Module', 'imports', symbol, path));
}

export function ensureModuleImport(tree: Tree, service: string, moduleName: string, statement: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  const current = tree.read(path, 'utf8') ?? '';
  const { symbol, from } = importParts(statement);
  tree.write(path, ensureNamedImport(current, symbol, from, path));
}

export function addModuleController(tree: Tree, service: string, moduleName: string, controller: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  tree.write(
    path,
    appendDecoratorArrayElement(tree.read(path, 'utf8') ?? '', 'Module', 'controllers', controller, path)
  );
}

export function addModuleProvider(tree: Tree, service: string, moduleName: string, providerLiteral: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  tree.write(
    path,
    appendDecoratorArrayElement(tree.read(path, 'utf8') ?? '', 'Module', 'providers', providerLiteral, path)
  );
}

export function addModuleImportItem(tree: Tree, service: string, moduleName: string, item: string): void {
  const path = joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`);
  if (!tree.exists(path)) throw new Error(`${path} is missing`);
  tree.write(path, appendDecoratorArrayElement(tree.read(path, 'utf8') ?? '', 'Module', 'imports', item, path));
}

export function wireNestUseCase(
  tree: Tree,
  options: { service: string; moduleName: string; name: string; repository: string; kind: 'cmd' | 'qry' }
): void {
  const className = `${classify(options.name)}${options.kind === 'cmd' ? 'Command' : 'Query'}`;
  const repo = `${classify(options.repository)}Repository`;
  const folder = `./application/${options.name}/${options.name}.${options.kind}`;
  ensureModuleImport(
    tree,
    options.service,
    options.moduleName,
    backendSnippet('named-import.ts', { symbol: className, from: folder })
  );
  ensureModuleImport(
    tree,
    options.service,
    options.moduleName,
    backendSnippet('named-import.ts', { symbol: repo, from: `./domain/${options.repository}.repository` })
  );
  addModuleProvider(
    tree,
    options.service,
    options.moduleName,
    backendSnippet('use-case.provider.ts', {
      className,
      repositoryCamel: camel(options.repository),
      repositoryClass: repo,
    })
  );
}

export function resolveUseCase(
  tree: Tree,
  service: string,
  moduleName: string,
  useCase: string
): { kind: 'cmd' | 'qry'; className: string; importPath: string } {
  const root = nestModuleRoot(service, moduleName);
  const cmd = joinPathFragments(root, 'application', useCase, `${useCase}.cmd.ts`);
  const qry = joinPathFragments(root, 'application', useCase, `${useCase}.qry.ts`);
  const hasCmd = tree.exists(cmd);
  const hasQry = tree.exists(qry);
  if (hasCmd && hasQry) {
    throw new Error(`Use case ${useCase} matches both a command and a query`);
  }
  if (hasCmd) {
    return {
      kind: 'cmd',
      className: `${classify(useCase)}Command`,
      importPath: `../../../application/${useCase}/${useCase}.cmd`,
    };
  }
  if (hasQry) {
    return {
      kind: 'qry',
      className: `${classify(useCase)}Query`,
      importPath: `../../../application/${useCase}/${useCase}.qry`,
    };
  }
  throw new Error(`Use case ${useCase} is missing. Run nest-command or nest-query.`);
}
