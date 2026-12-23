# Refactor

Read when the proposal change type is `refactor`.

## Internal problem

Identify the internal design problem, transformation and externally observable behavior to preserve.

## Specs

For a pure refactor set `skip_specs: true` in the change's `.openspec.yaml`, omit delta files and keep design and verification mandatory.

## Characterization

Run or supply passing characterization tests before changing internals. Compare outputs, failures and side effects for the same inputs afterward. If a consumer contract must change, stop and seek renewed scope approval before proceeding.

## Docs

Cite whether `docs/` exists and create or reuse it when missing. A pure internal refactor may leave Zensical pages unchanged when observable behavior, public contracts and setup stay the same. Record that decision. If setup or documented architecture changes, update `docs/content/`. Follow [docs.md](../documentation/docs.md).
