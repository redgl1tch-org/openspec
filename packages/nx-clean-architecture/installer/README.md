# OpenSpec installer

From the consumer repository root, on macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/redgl1tch-org/openspec/main/packages/nx-clean-architecture/installer/install.sh | bash
```

The installer uses [Gum](https://github.com/charmbracelet/gum) for prompts, in-progress spinners, persistent step logs, and the completion summary. If `gum` is missing, it installs the latest release into `~/.local/bin`.

The installer:

1. Installs or updates the latest OpenSpec CLI.
2. Detects available custom schemas and asks which one to install.
3. Runs `openspec init --tools none --no-animation`.
4. Installs OpenSpec project skills and adds the installed skill paths to `.gitignore`.
5. Copies the selected schema, copies `nx-clean-architecture` engineer skills into `.agents/skills/`, and updates `openspec/config.yaml`.
6. Validates the installed schema.

Non-interactive overrides: `OPENSPEC_SCHEMA`, `OPENSPEC_SCHEMAS_REF`, and `OPENSPEC_YES=1`. Schema-specific overrides are documented with each schema.
