# Refactor

Identify the internal design problem, transformation and externally observable behavior to preserve. For a pure refactor set `skip_specs: true` in the change's `.openspec.yaml`, omit delta files and keep design and verification mandatory.

Run or supply passing characterization tests before changing internals. Compare outputs, failures and side effects for the same inputs afterward. If a consumer contract must change, stop and seek renewed scope approval before proceeding.
