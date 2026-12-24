import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function writeApiClientProject(tree: Tree, service: string): void {
  const root = joinPathFragments('packages/frontend/api-clients', service);
  tree.write(
    joinPathFragments(root, 'project.json'),
    JSON.stringify(
      {
        name: `${service}-api-client`,
        root,
        tags: ['platform:frontend', 'type:library', 'scope:shared'],
        targets: {
          generate: {
            executor: 'nx:run-commands',
            dependsOn: [`${service}:openapi`],
            options: { command: `pnpm exec ng-openapi -c ${root}/ng-openapi.mjs` },
          },
        },
      },
      null,
      2
    ) + '\n'
  );
  tree.write(
    joinPathFragments(root, 'ng-openapi.mjs'),
    `export default {
  clientName: '${service}',
  input: 'microservices/${service}/openapi.json',
  output: '${root}/src/generated',
};
`
  );
  tree.write(joinPathFragments(root, 'src/index.ts'), 'export {};\n');
  tree.write(
    joinPathFragments(root, 'README.md'),
    `# ${service} API client\n\nGenerated sources live in \`src/generated\` and must not be edited.\n`
  );
  tree.write(joinPathFragments(root, 'eslint.generated.mjs'), "export default [{ ignores: ['src/generated/**'] }];\n");
}
