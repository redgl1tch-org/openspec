# Failure boundaries

For each operation distinguish expected business failures from unexpected technical exceptions.

- Return a typed `Result` with the applicable business errors. Keep HTTP codes and presentation messages outside the inner layers. Reuse an existing Result package. Whether to add a new shared Result package is an impact decision based on real consumers, not a textual requirement of this contract.
- Map business failures to documented HTTP responses in NestJS. Use global exception filters for unexpected failures and a consistent response shape without internal details.
- Translate recognized HTTP failures in the Angular repository adapter. The facade turns failures into view state. Do not present an unknown outage as a business rejection.
- Preserve the original cause when translating exceptions. Never swallow exceptions or rejected promises, or log sensitive values.

Verify both the returned outcome and persisted state. Failure during an atomic operation must leave no partial writes.
