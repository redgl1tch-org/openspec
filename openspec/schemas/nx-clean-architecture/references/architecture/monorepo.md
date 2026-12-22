# Nx workspace

## Layout

```text
├── nx.json
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.base.json
├── eslint.config.mjs
├── openspec/
│   ├── config.yaml
│   ├── schemas/nx-clean-architecture/
│   ├── specs/
│   └── changes/
├── docs/
├── apps/<app-name>/
├── microservices/<service-name>/
└── packages/
    ├── frontend/design-system/
    ├── frontend/ui/
    ├── frontend/<package-name>/
    ├── backend/<package-name>/
    ├── shared/arch/
    └── shared/<package-name>/
```

`docs/` is the Zensical workspace documentation project. It declares `platform:docs`, `type:docs` and `scope:shared`. Follow [docs.md](docs.md).

## Inspection

For impact analysis, inspect `nx.json`, pnpm workspace globs, project configuration and actual imports.

Use `pnpm nx show projects` and `pnpm nx show project <name> --json` to confirm roots, targets and tags. Inspect the project graph and check consumers outside static imports, especially generated clients and events. Follow [events.md](events.md) for event consumers.

## Tags

Each project declares a platform (`platform:frontend`, `platform:backend`, `platform:shared`), a type (`type:app`, `type:microservice`, `type:library`) and a business scope (`scope:<business-context>` or `scope:shared`). Apply the [dependency rules](../conventions/dependencies.md).

## Toolchain

Pin Node and pnpm. Commit the lockfile, install with `pnpm install --frozen-lockfile` for verification and inherit strict TypeScript, ESLint and Prettier settings. When pnpm ignores native optional builds that a dependency needs, set explicit `pnpm.onlyBuiltDependencies` or `allowBuilds` entries in the workspace config instead of leaving silent install gaps.

## Scaffolding

Always use `pnpm nx g … --no-interactive`. Prefer these recipes, then complete the post-generate checklist. Generators fix layout and tags; they do not finish proxy, typecheck, e2e or Storybook runtime contracts.

```sh
# Primitive UI library
pnpm nx g @nx/angular:library \
  --directory=packages/frontend/ui --name=ui --importPath=@org/ui \
  --buildable --prefix=nx --standalone --strict \
  --tags=platform:frontend,type:library,scope:shared \
  --unitTestRunner=vitest-angular --linter=eslint --no-interactive

pnpm nx g @nx/angular:storybook-configuration ui \
  --tsConfiguration=true --generateStories=true --interactionTests=true \
  --configureStaticServe=true --linter=eslint --no-interactive

# NestJS service
pnpm nx g @nx/nest:application \
  --directory=microservices/<service> --name=<service> \
  --tags=platform:backend,type:microservice,scope:<ctx> \
  --strict --unitTestRunner=vitest --linter=eslint --e2eTestRunner=none \
  --no-interactive

# Angular app (choose a free --port; default 4200 often collides)
pnpm nx g @nx/angular:application \
  --directory=apps/<app> --name=<app> \
  --tags=platform:frontend,type:app,scope:<ctx> \
  --routing --style=css --prefix=app --strict --port=4300 \
  --unitTestRunner=vitest-angular --e2eTestRunner=playwright \
  --linter=eslint --no-interactive
```

`--backendProject=<service>` or Nest `--frontendProject=<app>` creates a proxy stub. Treat that as incomplete until the [frontend proxy rules](frontend.md) are applied. Pass explicit serve ports when defaults are occupied, for example `pnpm nx serve <app> --port=4300 --proxyConfig=apps/<app>/proxy.conf.mjs` and `PORT=3100 pnpm nx serve <service>`.

## Post-generate checklist

1. Override Angular app `typecheck` so it does not rely on `tsc --build` project references to non-composite libs. Follow [typescript.md](../conventions/typescript.md).
2. Replace JSON proxy stubs with an `.mjs` proxy that bypasses HTML navigations. Follow [frontend.md](frontend.md).
3. Repair Playwright so e2e starts the real API, PostgreSQL and the proxied web app. Follow [frontend testing](../testing/frontend.md).
4. Point Storybook `tsconfig` `outDir` outside `src` and declare UI peers (`tslib`, `@angular/router` when used). Follow [design-system.md](design-system.md).
5. Wire MikroORM with `forRootAsync` and runtime env. Follow [microservices.md](microservices.md).
6. Automate OpenAPI + `ng-openapi` generation without editing generated client sources. Follow [packages.md](packages.md).
7. Mount Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production. Follow [microservices.md](microservices.md).
