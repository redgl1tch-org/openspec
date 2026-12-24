import {
  joinPathFragments,
  readProjectConfiguration,
  updateJson,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';

function proxySource(apiOrigin: string): string {
  return `export default {
  '/api': {
    target: '${apiOrigin}',
    secure: false,
    changeOrigin: true,
    bypass(req) {
      if (req.headers.accept?.includes('text/html')) {
        return '/index.html';
      }
    },
  },
};
`;
}

export function applyAngularApplicationRepairs(
  tree: Tree,
  options: { name: string; port: number; apiOrigin: string }
): void {
  const root = joinPathFragments('apps', options.name);
  tree.write(
    joinPathFragments(root, 'tsconfig.typecheck.json'),
    JSON.stringify(
      {
        extends: './tsconfig.app.json',
        compilerOptions: {
          rootDir: '../..',
          declarationMap: false,
        },
        include: ['src/**/*.ts'],
      },
      null,
      2
    ) + '\n'
  );
  tree.write(joinPathFragments(root, 'proxy.conf.mjs'), proxySource(options.apiOrigin));
  tree.write(joinPathFragments(root, 'proxy.e2e.conf.mjs'), proxySource(options.apiOrigin));
  tree.write(
    joinPathFragments(root, 'playwright.config.ts'),
    `import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 1,
  use: { baseURL: 'http://localhost:${options.port}' },
  webServer: [
    {
      command: 'pnpm nx serve-e2e ${options.name}',
      url: 'http://localhost:${options.port}',
      reuseExistingServer: false,
    },
  ],
});
`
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
    tree.write(setup, `${currentSetup}import '@angular/localize/init';\n`);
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
