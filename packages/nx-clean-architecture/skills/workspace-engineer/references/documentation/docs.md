# Workspace documentation

Read when `docs/` is missing or this change may affect Zensical pages.

## Project

Every consumer workspace documents itself in one Zensical Nx project named `docs` with root `docs/`. Do not create `packages/docs`. Do not choose MkDocs, VitePress, Docusaurus or another generator. Python, `uv` and Zensical stay inside `docs/`.

Inspect the workspace first. Cite whether `docs/` exists. If it is missing, create or reuse it in this change, including a backend-only change. If `docs/` is missing, create it with the docs generator. Consult `workspace-engineer`.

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

Declare navigation as a `nav` list under `[project]`. Each titled entry is an inline table. Do not write `[project.nav]`. That table can build while the sidebar shows `none` and links to titles instead of pages.

```toml
nav = [
  { "Home" = "index.md" },
  { "Workspace" = "workspace/index.md" },
  { "<app-name>" = [
    { "Technical" = "apps/<app-name>/technical/index.md" },
    { "Engineering" = "apps/<app-name>/engineering/index.md" },
    { "Product" = "apps/<app-name>/product/index.md" },
  ] },
  { "<service-name>" = [
    { "Technical" = "microservices/<service-name>/technical/index.md" },
    { "Engineering" = "microservices/<service-name>/engineering/index.md" },
    { "Product" = "microservices/<service-name>/product/index.md" },
  ] },
]
```

When `docs/` is created or reused and `nav` is missing, incomplete, or written as `[project.nav]`, set this list. Home may stay first. Then follow Workspace, each app, and each microservice. Include Technical, Engineering and Product for each app and microservice that has those pages.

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

Write every page in English. Use facts from the workspace under change. Do not copy example project names as if they were discovered. Fill every heading in the matching template. Explain the topic. Do not leave a heading with only a command, a path or a name. Link the generated OpenAPI document, Storybook and package READMEs as repository paths or pages under docs/content; do not use relative Markdown links outside docs/content. Do not paste those artifacts. Keep `nav` aligned with the pages that exist.

When a change creates or updates a Zensical page, read the matching template. Do not open unused templates. Home and Workspace templates live with this skill. App templates live with `frontend-engineer`. Service templates live with `backend-engineer`.

| Page | Path | Template |
| --- | --- | --- |
| Home | `docs/content/index.md` | [home.md](home.md) |
| Workspace | `docs/content/workspace/index.md` | [workspace.md](workspace.md) |
| App technical | `docs/content/apps/<app-name>/technical/index.md` | `frontend-engineer` `references/documentation/app-technical.md` |
| App engineering | `docs/content/apps/<app-name>/engineering/index.md` | `frontend-engineer` `references/documentation/app-engineering.md` |
| App product | `docs/content/apps/<app-name>/product/index.md` | `frontend-engineer` `references/documentation/app-product.md` |
| Service technical | `docs/content/microservices/<service-name>/technical/index.md` | `backend-engineer` `references/documentation/service-technical.md` |
| Service engineering | `docs/content/microservices/<service-name>/engineering/index.md` | `backend-engineer` `references/documentation/service-engineering.md` |
| Service product | `docs/content/microservices/<service-name>/product/index.md` | `backend-engineer` `references/documentation/service-product.md` |

Libraries have no Product section. Document them under `docs/content/workspace/`, or in the Technical section of the app or service that consumes them.

## First creation

When `docs/` is first created, the minimum content is `index.md` and `workspace/`. Add `apps/<app-name>/` or `microservices/<service-name>/` when that project already exists or is created in the same change.

## Related artifacts

Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract, and may link `/docs` for non-production Swagger UI. Those links do not replace the generated OpenAPI contract or the Zensical page. Write Markdown by hand. Do not generate pages from OpenAPI or source code.

## Tags and isolation

`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library.

## When to update pages

When a change touches an Angular app, a NestJS microservice, shared libraries, the design system or workspace setup, assess whether pages must change. Update the matching pages when observable product behavior, a public contract, setup, or the way a person works in that project changes. A pure internal refactor may leave pages unchanged. Record that decision. Land documentation edits in the same task group as the work that caused them.

## Verification

Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. After a successful build, inspect the built sidebar in `docs/site/index.html` or the served site. Labels must be the page or section titles. Each nav link must resolve to a built page. A label of `none`, a link that uses a title instead of a page path, or a missing Workspace, app or microservice entry is `FAILED`. For each created or updated page, confirm the matching template headings exist and that no required heading is empty. A missing heading, an empty heading, or a heading filled only with a command, path or name is `FAILED`. A successful `zensical build` alone does not pass. If pages and navigation were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
