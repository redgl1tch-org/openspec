import {
  joinPathFragments,
  readProjectConfiguration,
  updateJson,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';
import { angularPackageRange } from '../../../lib/dependencies.js';
import { assertGeneratorName } from '../../../lib/names.js';

export function applyAngularApplicationRepairs(
  tree: Tree,
  options: { name: string; port: number; apiOrigin: string }
): void {
  assertGeneratorName(options.name, 'Angular app name');
  const root = joinPathFragments('apps', options.name);
  const typecheckConfigPath = joinPathFragments(root, 'tsconfig.typecheck.json');
  const proxyPath = joinPathFragments(root, 'proxy.conf.mjs');
  const proxyE2ePath = joinPathFragments(root, 'proxy.e2e.conf.mjs');
  const playwrightPath = joinPathFragments(root, 'playwright.config.ts');

  const project = readProjectConfiguration(tree, options.name);
  project.targets = project.targets ?? {};
  project.targets.typecheck ??= {
    executor: 'nx:run-commands',
    options: {
      command: `tsc -p apps/${options.name}/tsconfig.typecheck.json --noEmit`,
    },
  };
  const serve = project.targets.serve ?? {};
  const port = serve.options?.port ?? options.port;
  project.targets.serve = {
    ...serve,
    options: {
      ...(serve.options ?? {}),
      port,
      proxyConfig: serve.options?.proxyConfig ?? `apps/${options.name}/proxy.conf.mjs`,
    },
  };
  project.targets['serve-e2e'] ??= {
    executor: 'nx:run-commands',
    options: {
      command: `pnpm nx serve ${options.name} --port=${port} --proxyConfig=apps/${options.name}/proxy.e2e.conf.mjs`,
    },
  };
  project.targets.e2e ??= {
    executor: 'nx:run-commands',
    options: {
      command: `pnpm exec playwright test -c apps/${options.name}/playwright.config.ts`,
    },
  };
  if (tree.exists('package.json')) {
    updateJson(tree, 'package.json', json => {
      json.devDependencies = json.devDependencies ?? {};
      json.devDependencies['@playwright/test'] =
        json.devDependencies['@playwright/test'] ?? json.dependencies?.['@playwright/test'] ?? '^1.37.0';
      return json;
    });
  }

  const proxy = renderTemplate(libTemplate('angular-application/proxy.conf.mjs'), { apiOrigin: options.apiOrigin });
  const playwright = renderTemplate(libTemplate('angular-application/playwright.config.ts'), {
    name: options.name,
    port,
  });

  if (!tree.exists(typecheckConfigPath)) {
    tree.write(typecheckConfigPath, renderTemplate(libTemplate('angular-application/tsconfig.typecheck.json')));
  }
  if (!tree.exists(proxyPath)) tree.write(proxyPath, proxy);
  if (!tree.exists(proxyE2ePath)) tree.write(proxyE2ePath, proxy);
  if (!tree.exists(playwrightPath)) tree.write(playwrightPath, playwright);
  updateProjectConfiguration(tree, options.name, project);
}

export function applyAngularLocalize(tree: Tree, app: string): void {
  assertGeneratorName(app, 'Angular app name');
  if (tree.exists('package.json')) {
    updateJson(tree, 'package.json', json => {
      json.dependencies = json.dependencies ?? {};
      json.dependencies['@angular/localize'] =
        json.dependencies['@angular/localize'] ?? angularPackageRange(tree, '@angular/localize');
      return json;
    });
  }
  const setup = joinPathFragments('apps', app, 'src/test-setup.ts');
  const currentSetup = tree.exists(setup) ? tree.read(setup, 'utf8') ?? '' : '';
  if (!currentSetup.includes('@angular/localize/init')) {
    const localizeImport = renderTemplate(libTemplate('angular-application/localize-setup.ts')).replace(/\n$/, '');
    tree.write(setup, `${currentSetup}${localizeImport}\n`);
  }
  const project = readProjectConfiguration(tree, app);
  project.targets = project.targets ?? {};
  const build = project.targets.build ?? { options: {} };
  const buildOptions = { ...(build.options ?? {}) };
  const polyfills = Array.isArray(buildOptions.polyfills)
    ? [...buildOptions.polyfills]
    : buildOptions.polyfills
      ? [buildOptions.polyfills]
      : [];
  if (!polyfills.includes('@angular/localize/init')) {
    polyfills.push('@angular/localize/init');
  }
  buildOptions.polyfills = polyfills;
  project.targets.build = { ...build, options: buildOptions };
  const testTarget = project.targets.test ?? { options: {} };
  const testOptions = { ...(testTarget.options ?? {}) };
  const setupFiles = Array.isArray(testOptions.setupFiles) ? [...testOptions.setupFiles] : [];
  if (!setupFiles.includes(setup)) {
    setupFiles.push(setup);
  }
  testOptions.setupFiles = setupFiles;
  project.targets.test = { ...testTarget, options: testOptions };
  updateProjectConfiguration(tree, app, project);
}
