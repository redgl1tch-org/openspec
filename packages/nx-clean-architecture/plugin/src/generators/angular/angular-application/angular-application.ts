import {
  joinPathFragments,
  readProjectConfiguration,
  updateJson,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';

export function applyAngularApplicationRepairs(
  tree: Tree,
  options: { name: string; port: number; apiOrigin: string }
): void {
  const root = joinPathFragments('apps', options.name);
  tree.write(
    joinPathFragments(root, 'tsconfig.typecheck.json'),
    renderTemplate(libTemplate('angular-application/tsconfig.typecheck.json'))
  );
  const proxy = renderTemplate(libTemplate('angular-application/proxy.conf.mjs'), { apiOrigin: options.apiOrigin });
  tree.write(joinPathFragments(root, 'proxy.conf.mjs'), proxy);
  tree.write(joinPathFragments(root, 'proxy.e2e.conf.mjs'), proxy);
  tree.write(
    joinPathFragments(root, 'playwright.config.ts'),
    renderTemplate(libTemplate('angular-application/playwright.config.ts'), {
      name: options.name,
      port: options.port,
    })
  );

  const project = readProjectConfiguration(tree, options.name);
  project.targets = project.targets ?? {};
  project.targets.typecheck = {
    executor: 'nx:run-commands',
    options: {
      command: `tsc -p apps/${options.name}/tsconfig.typecheck.json --noEmit`,
    },
  };
  project.targets.serve = {
    ...(project.targets.serve ?? {}),
    options: {
      ...(project.targets.serve?.options ?? {}),
      port: options.port,
      proxyConfig: `apps/${options.name}/proxy.conf.mjs`,
    },
  };
  project.targets['serve-e2e'] = {
    executor: 'nx:run-commands',
    options: {
      command: `pnpm nx serve ${options.name} --port=${options.port} --proxyConfig=apps/${options.name}/proxy.e2e.conf.mjs`,
    },
  };
  updateProjectConfiguration(tree, options.name, project);
}

export function applyAngularLocalize(tree: Tree, app: string): void {
  if (tree.exists('package.json')) {
    updateJson(tree, 'package.json', json => {
      json.dependencies = json.dependencies ?? {};
      json.dependencies['@angular/localize'] = json.dependencies['@angular/localize'] ?? '^22.0.0';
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
