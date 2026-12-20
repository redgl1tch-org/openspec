# Changelog

Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `3`.

## Unreleased

- Harden `nx-clean-architecture` approval gates with schema revision `3`. `scope-approval.md` blocks specs and design until it exists. `implementation-approval.md` blocks apply until it exists. Instructions require a human approver and forbid agent self-approval. Archive review stays on `operations.archive` and the `review-verification` lifecycle action.
- Align `nx-clean-architecture` with OpenSpec 2.4.1: schema revision `2`, short stack reminder in instructions, full stack in `context`, `references/` resolved through `openspec schema which`, and proposal/specs/tasks instructions that follow `openspec validate --strict`. Consumer config and the new preset carry `rules`, `operations` and a `review-verification` archive lifecycle action. `install.sh` still copies the schema folder and now merges that config without replacing existing keys.
- Require a decided `packages/frontend/design-system` and a consuming `packages/frontend/ui` library before creating or extending Angular UI. Decide the design system with the `design-system` skill and use `ui-ux-pro-max` for frontend interface tasks. Install both skills with `nx-clean-architecture`.
- Fix `nx-clean-architecture` so agents assume Angular, NestJS, MikroORM, PostgreSQL, typed Result contracts and generated Angular clients instead of asking for a stack. Reuse existing Result packages and API clients; create them only when this change has real consumers. Record the stack in consumer `openspec/config.yaml` context during install, including when `context:` already holds other notes.
- Add `install.sh` to install the latest OpenSpec CLI, project skills from skills.sh, and a selected custom schema. `nx-clean-architecture` creates an Nx workspace with `pnpx create-nx-workspace@latest` when the current directory is not already Nx.
- Use Gum for installer prompts and status, and install Gum automatically when it is missing.
- Enter the newly created Nx workspace even when sibling directories already contain `nx.json`.
- Add the `nx-clean-architecture` schema, six templates and sixteen guidance references.
- Test OpenSpec 2.4.1, including `skip_specs: true` reported as `skipped`.
- Record acceptance results in `docs/validation/nx-clean-architecture.md`. The ten scenarios passed. v1 is not tagged or published.

## Reviewing an upstream fork

1. Fork the current `spec-driven` schema under a temporary name.
2. Compare artifact IDs, templates and instructions with this folder.
3. Adopt an upstream change only after the eight-artifact graph, `skip_specs` path and `schema which` reference routes still hold.
