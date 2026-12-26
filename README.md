<p align="center">
  <a href="https://github.com/Fission-AI/OpenSpec">
    <picture>
      <source srcset="https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/assets/openspec_bg.png">
      <img src="https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/assets/openspec_bg.png" alt="OpenSpec logo">
    </picture>
  </a>
</p>

# OpenSpec schemas

[![Tests](https://github.com/redgl1tch-org/openspec/actions/workflows/test.yml/badge.svg)](https://github.com/redgl1tch-org/openspec/actions/workflows/test.yml)

Portable OpenSpec schemas for consumer repositories. The nx-clean-architecture schema source is in `packages/nx-clean-architecture/schema`; the installer copies it to `openspec/schemas/` in consumer repositories.

## Schema catalog

| Schema | Status | Description |
| --- | --- | --- |
| [`nx-clean-architecture`](packages/nx-clean-architecture/schema/README.md) | [![nx-clean-architecture](https://github.com/redgl1tch-org/openspec/actions/workflows/nx-clean-architecture.yml/badge.svg)](https://github.com/redgl1tch-org/openspec/actions/workflows/nx-clean-architecture.yml) | Schema for one business change in an Nx and pnpm workspace. |

## Install

From the consumer repository root, on macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/redgl1tch-org/openspec/main/packages/nx-clean-architecture/installer/install.sh | bash
```

See [installer/README.md](packages/nx-clean-architecture/installer/README.md) for details.

## Preset collections

Schemas may also be linked as a preset collection:

```sh
openspec preset add <schema-name> https://github.com/redgl1tch-org/openspec
```

`openspec preset add` records the collection commit in `openspec/config.yaml`. After the first published revision, pin that commit for a reproducible install.

## Local checks

```sh
pnpm install
pnpm test
openspec schema validate nx-clean-architecture
```
