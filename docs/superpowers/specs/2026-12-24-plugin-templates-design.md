# Plugin generator templates

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `26` (unchanged)

## Goal

Move every piece of workspace code that `plugins/nx-clean-architecture` writes or inserts today out of TypeScript template strings and into template files. Generators keep validation, paths, names and wiring decisions. Opening `files/` or `src/lib/templates/` shows the code that lands in the consumer workspace.

Generated output stays the same: same paths, same source, same composition updates. Skills, generator commands and option schemas stay as they are.

Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.

## Why

The plugin currently embeds generated files, wiring snippets and project configs in TypeScript. Reviewing what a generator adds means reading escaped strings, interpolations and patches mixed with control flow. Template files make that generated shape readable in the editor with the real language highlighting.

Nx generators remain TypeScript functions over a virtual `Tree`. The template layer only supplies file and snippet text.

## Decisions

| Topic | Decision |
| --- | --- |
| Success | Every string the plugin writes or inserts into the workspace comes from a template file. Existing generator tests still pass without rewriting business assertions. |
| Approach | One EJS helper, `renderTemplate`. Templates keep their real extension (`.ts`, `.html`, `.mjs`, `.json`, …). |
| Scope | New artifact files, workspace project files, JSON/config written by the plugin, and wiring or patch snippets inserted into existing files. |
| Identical output | Same destination paths and same emitted text as revision 26, after the current `formatFiles` call. |
| Layout | Single-generator artifacts live in `src/generators/<name>/files/`. Shared wiring and project repairs live in `src/lib/templates/`. |
| Destination paths | TypeScript still computes workspace paths. Templates describe content only. |
| One-line snippets | Imports, exports and provider literals are templates too. |
| Orchestration stays in TS | Preconditions, `project.json` target updates, `updateJson` on `package.json`, Storybook stub deletion, and “does this import already exist?” checks. |
| `ejs` | Declare `ejs` on the plugin and on this repository so tests and consumer installs can import it. Nx already depends on EJS; this repo does not resolve it as a direct import today. |
| Install | `install.sh` already copies the plugin with `cp -R`. Templates travel with that copy. |
| Schema revision | Stay on `26`. This is an internal plugin refactor. |
| Skills and commands | Unchanged. `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive` stays the invoke path. |
| Commit | Do not commit unless the user asks. |

## Architecture

```text
generator / wiring helper
  → validate (unchanged)
  → build template data (class names, imports, flags, lists)
  → renderTemplate(path, data)
  → tree.write for a new file, or insert the rendered snippet into an existing file
  → formatFiles
```

`renderTemplate(absolutePath, data)` reads UTF-8 and renders with EJS.

Path helpers:

- `generatorTemplate(import.meta.url, fileName)` resolves `files/<fileName>` next to the calling generator module.
- `libTemplate(relativePath)` resolves `src/lib/templates/<relativePath>`.

Placeholder bodies such as `throw new Error('<symbol> is not implemented')` live in the template text. TypeScript may still compute the symbol name and pass it in as data.

| EJS form | Use |
| --- | --- |
| `<%= value %>` | Names, import paths, ports, origins |
| `<% if %>` | Page with or without module, nested vs flat `app.module.ts` |
| `<% for %>` | Facade fields and actions for existing use cases |

If the template file is missing, unreadable, or a referenced datum is missing, the generator throws and Nx does not flush the `Tree`.

## Layout

```text
plugins/nx-clean-architecture/src/generators/nest-entity/
├── generator.ts
├── schema.json
├── schema.d.ts
└── files/
    └── entity.ts

plugins/nx-clean-architecture/src/lib/
├── render-template.ts
└── templates/
    ├── frontend/
    ├── backend/
    ├── angular-application/
    ├── nest-service/
    ├── api-client/
    └── docs/
```

Placement rules:

- Artifact owned by one generator → `src/generators/<generator>/files/`
- Text written by a shared helper, or by more than one generator → `src/lib/templates/`
- Template basename matches the artifact kind (`entity.ts`, `page.html`), not the dynamic workspace filename
- Empty style files still exist as empty templates so the generated set is visible on disk

Command and query each keep their own template, even where the text is almost the same. Opening the file shows that artifact.

## Templates by owner

### Generator `files/`

| Generator | Templates |
| --- | --- |
| `angular-errors` | `errors.ts` |
| `angular-model` | `model.ts` |
| `angular-repository` | `repository.ts` |
| `angular-command` | `command.ts` |
| `angular-query` | `query.ts` |
| `angular-mapper` | `mapper.ts` |
| `angular-http-repository` | `http-repository.ts` |
| `angular-page` | `page.ts`, `page.html`, `page.scss` |
| `angular-ui-component` | `component.ts`, `component.html`, `component.scss` |
| `nest-entity` | `entity.ts` |
| `nest-value-object` | `value-object.ts` |
| `nest-errors` | `errors.ts`, `failure.ts` |
| `nest-repository` | `repository.ts` |
| `nest-command` | `command.ts` |
| `nest-query` | `query.ts` |
| `nest-controller` | `controller.ts`, `dto.ts` |
| `nest-orm-entity` | `orm-entity.ts` |
| `nest-mapper` | `mapper.ts` |
| `nest-mikro-orm-repository` | `mikro-orm-repository.ts` |
| `nest-event` | `event.ts` |
| `nest-event-publisher` | `publisher.ts` |
| `nest-event-consumer` | `consumer.ts` |
| `design-system` | `README.md` |
| `shared-library` | `README.md` |

`angular-module`, `angular-facade`, `nest-module`, `angular-application`, `nest-service`, `api-client` and `docs` write through helpers, so their templates live under `src/lib/templates/`.

`ui-library` writes no source files. Its repairs stay in TypeScript.

### Shared `src/lib/templates/`

| Folder | Contents |
| --- | --- |
| `frontend/` | Module shell (`provide-<module>.ts`, `index.ts`), index export lines, provider and import snippets, facade, route entry, route provide import |
| `backend/` | Module shell (`<module>.module.ts`, `index.ts`), index export lines, import snippets, use-case provider, MikroORM `forFeature` item, `app.module.ts` import |
| `angular-application/` | `tsconfig.typecheck.json`, `proxy.conf.mjs`, `playwright.config.ts`, localize import line for `test-setup.ts` |
| `nest-service/` | MikroORM config and module, `generate-openapi.ts`, Swagger bootstrap snippet for `main.ts`, PersistenceModule import line |
| `api-client/` | `project.json`, `ng-openapi.mjs`, `src/index.ts`, `README.md`, `eslint.generated.mjs` |
| `docs/` | `project.json`, `package.json`, `pyproject.toml`, `zensical.toml`, content stubs, `.gitignore` |

`proxy.conf.mjs` and `proxy.e2e.conf.mjs` share one proxy template.

## Generator and wiring use

A feature generator becomes orchestration. Example shape for `nest-entity`:

```ts
assertNestModuleExists(tree, schema.service, schema.module);
const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.ts`);
assertFileDoesNotExist(tree, path);
tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'entity.ts'), {
  className: classify(schema.name),
  unimplementedCreate: `${classify(schema.name)}.create is not implemented`,
}));
exportFromNestIndex(
  tree,
  schema.service,
  schema.module,
  renderTemplate(libTemplate('backend/index-export-entity.ts'), {
    className: classify(schema.name),
    name: schema.name,
  })
);
```

Wiring helpers still decide whether a composition file exists and whether a snippet is already present. The inserted text comes from a template. Facade rewriting still lists existing use cases in TypeScript and renders `frontend/facade.ts` with that list.

Patches on files the official Nx generator created, such as Nest `main.ts` and Angular `test-setup.ts`, render a snippet and keep the current replace or append.

JSON and config files the plugin writes today with `JSON.stringify` or inline text become templates. TypeScript stops building those project literals in code.

## Errors

| Case | Behavior |
| --- | --- |
| Template missing or unreadable | Generator throws. No files change. |
| EJS datum missing | Render throws. No files change. |
| Artifact already exists, predecessor missing, Result ambiguous, plugin missing | Same as revisions 24–26. |
| Installed plugin lacks `files/` or `src/lib/templates/` | Reinstall the schema. |

## Testing

This repository is not an Nx workspace. Tests must not leave a consumer workspace in the tree.

1. **Existing generator unit tests** stay the contract for emitted paths, placeholders, wiring and failures. Do not rewrite their business assertions.
2. **Helper tests** cover interpolation, a conditional, a loop, and a missing template.
3. **Install** asserts the copied plugin contains representative templates, for example `src/generators/nest-entity/files/entity.ts` and `src/lib/templates/frontend/facade.ts`.
4. **Smoke** stays on the temporary workspace flow. A missing copied template fails generation.

Default `node --test` keeps running guidance, install, generator unit tests and smoke. Set `OPENSPEC_SKIP_GENERATOR_SMOKE=1` to skip smoke. Do not re-run AC-001 through AC-010.

## Out of scope

- Changing generated boilerplate, names, paths or wiring rules.
- New generators or new generator options.
- Publishing the plugin to npm.
- Bumping `schema.yaml` `version`.
- Changing skills, schema apply routing, approval gates, the eight-artifact graph, checker or archive wrapper.
- Moving TypeScript orchestration, Nx target updates or `package.json` dependency edits into templates.

## Files

Create:

- `docs/superpowers/specs/2026-12-24-plugin-templates-design.md`
- `plugins/nx-clean-architecture/src/lib/render-template.ts`
- `plugins/nx-clean-architecture/src/lib/templates/**`
- `plugins/nx-clean-architecture/src/generators/*/files/**` for generators that own artifact templates
- helper unit tests for `renderTemplate`

Modify:

- every plugin generator and lib helper that currently writes inline workspace text
- `plugins/nx-clean-architecture/package.json`
- `package.json` and `pnpm-lock.yaml`
- `tests/install.test.mjs`
- `tests/generators.test.ts`, or a new unit test file listed from the root `package.json` test script
- `CHANGELOG.md`

`schemas/nx-clean-architecture` stays a symlink to `openspec/schemas/nx-clean-architecture/`.

## Review checklist

- [ ] No `tree.write` of workspace source or config remains as an inline template string in the plugin.
- [ ] Wiring and patch snippets are template files.
- [ ] Generator tests still assert the same emitted shape.
- [ ] Install copies templates into `tools/nx-clean-architecture/`.
- [ ] Schema version stays `26`.
