# Nx workspace

Read for impact analysis, project tags or scaffolding.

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

`docs/` is the Zensical workspace documentation project. It declares `platform:docs`, `type:docs` and `scope:shared`. Follow [docs.md](documentation/docs.md).

## Inspection

Inspect `nx.json`, pnpm workspace globs, project configuration and actual imports.

Use `pnpm nx show projects` and `pnpm nx show project <name> --json` to confirm roots, targets and tags. Inspect the project graph and check consumers outside static imports, especially generated clients and events. Consult `backend-engineer` for event consumers.

## Tags

Each project declares a platform (`platform:frontend`, `platform:backend`, `platform:shared`), a type (`type:app`, `type:microservice`, `type:library`) and a business scope (`scope:<business-context>` or `scope:shared`). Apply [dependencies.md](dependencies.md).

## Toolchain

Pin Node and pnpm. Commit the lockfile with the task that changed it, following the installed schema `references/conventions/git.md`. Install with `pnpm install --frozen-lockfile` for verification and inherit strict TypeScript, ESLint and Prettier settings. When pnpm ignores native optional builds that a dependency needs, set explicit `pnpm.onlyBuiltDependencies` or `allowBuilds` entries instead of leaving silent install gaps.

## Scaffolding

Use only these commands. Pass `--no-interactive`. If the project already exists, reuse it. Do not regenerate it.

```sh
pnpm nx g @nx-clean-architecture/plugin:design-system --no-interactive
pnpm nx g @nx-clean-architecture/plugin:ui-library --no-interactive
pnpm nx g @nx-clean-architecture/plugin:angular-application <app> --scope=<ctx> --port=4300 --no-interactive
pnpm nx g @nx-clean-architecture/plugin:nest-service <service> --scope=<ctx> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:shared-library <name> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:api-client <service> --no-interactive
pnpm nx g @nx-clean-architecture/plugin:docs --no-interactive
```

Each generator finishes typecheck, proxy, Playwright harness, Storybook emit, MikroORM wiring, OpenAPI targets, Swagger mount, client package wiring or the docs project files. Do not repeat those repairs for a project this change just generated. Repair an older incomplete project by hand with the current skill rules.

`angular-application` also wires `@angular/localize`. Feature artifacts inside an Angular app belong to `frontend-engineer`.
Feature artifacts inside a Nest service belong to `backend-engineer`.
