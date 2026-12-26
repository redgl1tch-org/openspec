# Cross-platform failure boundaries

Read when defining expected failures, a `Result` contract, or behavior at a failure boundary. Platform-specific mapping belongs to `frontend-engineer` and `backend-engineer`.

For each operation distinguish expected business failures from unexpected technical exceptions.

## Result in inner layers

- Return a typed `Result` with the applicable business errors. Keep HTTP codes and presentation messages outside the inner layers. Reuse an existing `packages/shared/arch` package or another Result package. Whether to add `packages/shared/arch` is an impact decision based on real consumers. Do not create `packages/shared/result`.

## Preserve failure evidence

- Preserve the original cause when translating exceptions. Never swallow exceptions or rejected promises, or log sensitive values.

Verify both the returned outcome and any relevant persisted state. Failure during an atomic operation must leave no partial writes.
