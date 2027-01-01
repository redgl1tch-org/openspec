# @nx-clean-architecture/plugin

Nx generators for the `nx-clean-architecture` schema. This plugin scaffolds applications, libraries, services, modules, and feature slices that follow the architecture described by the schema.

## Generator conventions

### File system access

- Work only through the Nx `Tree`. Do not read or write the real file system from a generator.
- Use `joinPathFragments` for every path.
- Validate inputs with the shared helpers (`assertGeneratorName`, `assertAppExists`, `assertModuleExists`, `assertServiceExists`, `assertFileDoesNotExist`) before mutating the tree.

### Scaffolding files

- Prefer `generateFiles` for file scaffolding. Put templates under the generator's `files/` directory and name dynamic files with `__name__` (or another substitution key), for example `__name__.entity.ts`.
- Use the `.template` suffix for files that should be renamed, for example `__name__.spec.ts.template`. `generateFiles` removes the `.template` suffix automatically.
- Pass `tmpl: ''` in the substitutions object so `__tmpl__` segments are removed from generated file names.
- Use `OverwriteStrategy.KeepExisting` when a generator must preserve user-edited files (for example environment files).
- Keep `renderTemplate` for snippets that are inserted into existing files, such as provider registration or module wiring. Do not use it for whole-file scaffolding when `generateFiles` can express the same result.

### Formatting and tasks

- Every public generator must leave the tree formatted: call `await formatFiles(tree)` before returning, unless it is a pure composition that delegates formatting to its children.
- Return a `GeneratorCallback` for external side effects such as package installation. Compose multiple callbacks with `runTasksInSerial`.
- Composed generators (`*-feature`) should capture and return the callbacks produced by the generators they invoke instead of discarding them.

### Schemas

- Keep `schema.d.ts` and `schema.json` in sync.
- Every identifier option must declare a `pattern` matching `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`.
- Use `$default` with `{ "$source": "argv", "index": 0 }` for the primary positional argument.
- Use `x-priority` and descriptions to keep Nx Console forms usable.

### Testing

- Generator tests live next to the generator as `generator.spec.ts`.
- Use `createWorkspace` and the seed helpers from `tests/helpers` instead of touching the real file system.
- Template files must not match the Vitest include glob (`src/**/*.spec.ts`). Use the `.template` suffix for spec templates.
- Run `pnpm test` and `openspec schema validate nx-clean-architecture` before opening a pull request.
