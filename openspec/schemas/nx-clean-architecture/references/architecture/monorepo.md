# Nx workspace

For impact analysis, inspect `nx.json`, pnpm workspace globs, project configuration and actual imports.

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

Pin Node and pnpm. Commit the lockfile, install with `pnpm install --frozen-lockfile` for verification and inherit strict TypeScript, ESLint and Prettier settings.

Use `pnpm nx show projects` and `pnpm nx show project <name> --json` to confirm roots, targets and tags. Inspect the project graph and check consumers outside static imports, especially generated clients and events. Follow [events.md](events.md) for event consumers.

Each project declares a platform (`platform:frontend`, `platform:backend`, `platform:shared`), a type (`type:app`, `type:microservice`, `type:library`) and a business scope (`scope:<business-context>` or `scope:shared`). Apply the [dependency rules](../conventions/dependencies.md).

`docs/` is the Zensical workspace documentation project. It declares `platform:docs`, `type:docs` and `scope:shared`. Follow [docs.md](docs.md).
