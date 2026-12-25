# Workspace template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/workspace/index.md`

Workspace may name apps and microservices as consumers and link to their sections. Workspace does not document product behavior.

```markdown
# Workspace

<One paragraph: toolchain and what this monorepo contains.>

## Setup

<Install, run targets and required local tools.>

## Contribution

<How a person changes this repository.>

## Shared libraries

<Each `packages/shared/*` with purpose and public contract. Link the package README.>

## Frontend libraries

<`packages/frontend/*`, the design system and `ui`. Link Storybook for `ui`.>

## Backend libraries

<Each `packages/backend/*`, or state that none exist.>
```
