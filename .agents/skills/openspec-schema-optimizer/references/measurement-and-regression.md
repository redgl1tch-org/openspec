# Measurement and regression protocol

Use this protocol to make token-reduction claims reproducible and to catch quality regressions.

## 1. Baseline scope

Capture before editing:

- OpenSpec CLI version and schema resolution output.
- Target schema's complete file list and sizes.
- `schema.yaml` artifact graph and apply configuration.
- Assembled instruction payloads for `create`, each artifact, `apply`, and `archive` when relevant.
- The files each agent role actually reads, including auxiliary references.
- Representative change artifacts and quality outcomes, if available.

Do not count every file in the repo as prompt context. Only count files that are passed to the model, returned by a command, or actually opened by the agent in the measured scenario.

## 2. Measure three different quantities

1. **Direct prompt tokens:** tokens in the exact text provided to the model for the measured call, using the target model's tokenizer.
2. **Potential on-demand savings:** text that a previous agent habitually read but the optimized workflow now loads only conditionally. Report separately unless measured in an actual run.
3. **Artifact/output tokens:** generated proposal/spec/design/tasks/reference output. These are output costs, not prompt costs, and should not be mixed with prompt totals.

If the correct tokenizer is unavailable, report characters and words, or a token estimate with the formula/tool stated. Never present `characters / 4` as an exact count.

## 3. Fair comparison

Use identical:

- model and model version;
- agent runtime and tool definitions;
- user request and repository snapshot;
- context window and reasoning settings where controllable;
- acceptance criteria and verification steps.

Run at least three representative change types where the schema supports them:

- small internal fix/refactor;
- behavior/API feature;
- cross-cutting/architectural change.

Use more than one run if results are stochastic. Compare medians or ranges, not a single lucky run.

## 4. Record quality, not just cost

For each run record:

- requirements omitted or misinterpreted;
- incorrect assumptions or unnecessary code changes;
- number of clarification turns;
- number of agent iterations/retries;
- tests/validation attempted and passed;
- review defects and severity;
- whether the change met acceptance criteria.

A shorter prompt that increases retries or defects is not an optimization. Calculate cost per successfully completed and verified change where usage data allows.

## 5. Validate OpenSpec structure

Check installed CLI help, then run supported commands such as:

```bash
openspec version
openspec schema which <schema-name>
openspec schema validate <schema-name> --verbose
openspec templates
openspec instructions create --schema <schema-name>
```

For change-scoped instructions, use a representative isolated fixture:

```bash
openspec instructions <artifact-id> --change <fixture-change>
openspec instructions apply --change <fixture-change>
```

If the installed CLI does not support one of these flags/forms, use its `--help` output and document the alternative. Never assume a command succeeded without checking its exit code and output.

Structural validation is necessary but insufficient. Also perform:

- cross-file path/reference checks;
- YAML key spelling review;
- artifact purpose and acceptance criteria review;
- template rendering/quality review;
- task checkbox/progress tracking review;
- representative end-to-end plan/apply/review test;
- project-specific scripts and CI checks.

Do not run archive or spec-sync commands against production changes as a test. Use an isolated fixture or a disposable worktree.

## 6. Comparison table

Use a table like this in the report:

| Metric | Baseline | Optimized | Change | Measurement |
|---|---:|---:|---:|---|
| Create instruction tokens | | | | tokenizer / estimate |
| Proposal instruction tokens | | | | tokenizer / estimate |
| Specs instruction tokens | | | | tokenizer / estimate |
| Tasks instruction tokens | | | | tokenizer / estimate |
| Apply instruction tokens | | | | tokenizer / estimate |
| Context/reference tokens read per role | | | | measured run |
| Artifact output tokens | | | | model usage |
| Agent iterations | | | | run log |
| Verification failures | | | | test/review log |

Only include applicable artifacts/operations. Mark unavailable measurements as `not measured`, not zero.

## 7. Regression acceptance criteria

An optimization is ready only when:

- OpenSpec schema validation passes (or all failures are explained and pre-existing);
- schema resolution points to the intended optimized directory;
- all referenced templates and auxiliary files exist;
- every artifact dependency and apply gate is intentional;
- task tracking still works;
- critical requirements and safeguards are preserved;
- representative workflows produce usable artifacts and verified outcomes;
- measured token savings are separated from estimates and do not conceal increased iteration/rework.
