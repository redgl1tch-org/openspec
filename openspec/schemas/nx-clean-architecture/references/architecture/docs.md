# Workspace documentation

## Project

Every consumer workspace documents itself in one Zensical Nx project named `docs` with root `docs/`. Do not create `packages/docs`. Do not choose MkDocs, VitePress, Docusaurus or another generator. Python, `uv` and Zensical stay inside `docs/`. The rest of the workspace stays on pnpm, Nx, Angular, NestJS, MikroORM and PostgreSQL.

Inspect the workspace first. Cite whether `docs/` exists. If it is missing, create or reuse it in this change, including a backend-only change. Do not pick another generator.

Gitignore `site/`, `.venv/` and other generated Python or Zensical output. `package.json` exists so Nx and pnpm can discover the project. Scripts delegate to `uv` and `zensical`. Nx `serve` runs `zensical serve`. Nx `build` runs `zensical build`. Add `docs` to `pnpm-workspace.yaml`.

## Layout

```text
docs/
├── project.json
├── package.json
├── pyproject.toml
├── uv.lock
├── zensical.toml
├── content/
│   ├── index.md
│   ├── workspace/
│   ├── apps/<app-name>/
│   │   ├── technical/
│   │   ├── engineering/
│   │   └── product/
│   └── microservices/<service-name>/
│       ├── technical/
│       ├── engineering/
│       └── product/
└── site/
```

`zensical.toml` sets `docs_dir` to `content` and `site_dir` to `site`. The project root is already `docs/`, so the Zensical default `docs_dir = docs` is forbidden.

## Theme

The site uses the dark scheme as the first-visit default. Zensical names that scheme `slate`. List `slate` first, then `default`, and expose the light and dark toggle. Do not set the light scheme `default` as the initial palette. Do not select the first palette from `prefers-color-scheme`. When `docs/` is created or reused and that default is missing, set it.

```toml
[[project.theme.palette]]
scheme = "slate"
toggle.icon = "lucide/moon"
toggle.name = "Switch to light mode"

[[project.theme.palette]]
scheme = "default"
toggle.icon = "lucide/sun"
toggle.name = "Switch to dark mode"
```

## Content

Write every page in English.

- `docs/content/index.md`: site home. Point to workspace, apps and microservices.
- `docs/content/workspace/`: monorepo setup, contribution, `packages/shared/*`, `packages/frontend/*`, `packages/backend/*`, design system and `packages/frontend/ui`.
- `docs/content/apps/<app-name>/technical/`, `engineering/` and `product/`: architecture and consumed APIs; setup, tests and contribution; usage of that app.
- `docs/content/microservices/<service-name>/technical/`, `engineering/` and `product/`: architecture, HTTP/OpenAPI, events and persistence; setup, tests and contribution; observable service behavior for a person who uses or integrates it.

Libraries have no product section. Document them under `docs/content/workspace/`, or in the technical section of the app or service that consumes them. Zensical navigation follows Workspace, then each app, then each microservice.

## First creation

When `docs/` is first created, the minimum content is `index.md` and `workspace/`. Add `apps/<app-name>/` or `microservices/<service-name>/` when that project already exists or is created in the same change.

## Related artifacts

Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract, and may link `/docs` for non-production Swagger UI. Those links do not replace the generated OpenAPI contract or the Zensical page. Write Markdown by hand. Do not generate pages from OpenAPI or source code.

## Tags and isolation

`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library.

## When to update pages

When a change touches an Angular app, a NestJS microservice, shared libraries, the design system or workspace setup, assess whether pages must change. Update the matching pages when observable product behavior, a public contract, setup, or the way a person works in that project changes. A pure internal refactor may leave pages unchanged. Record that decision. Land documentation edits in the same task group as the work that caused them.

## Verification

Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. If pages were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
