# Bugfix

Read when the proposal change type is `bugfix`.

## Diagnosis

Contrast expected and observed behavior. Record a reproducible input, environment, affected consumers and evidence for the root cause. Distinguish hypotheses from observations.

## Specs

If the existing specification already requires the correct behavior, reference it without inventing a delta.

## Correction

After implementation approval, demonstrate the defect with a failing regression test at the public boundary. Apply the smallest correction and rerun the reproducer and affected tests. Check neighboring behavior for regressions.

## Docs

Cite whether `docs/` exists and create or reuse it when missing. If the defect or the fix changes observable behavior, a public contract, setup, or documented usage, update the matching Zensical pages. Follow [docs.md](../documentation/docs.md). If pages stay correct, record that no documentation update is needed.
