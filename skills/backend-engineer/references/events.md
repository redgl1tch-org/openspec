# Events

Read only when this change publishes or consumes events.

## When to use

HTTP remains the request/response contract. Use events only for asynchronous collaboration between bounded contexts or services.

## Broker

Inspect the workspace first. If a broker already exists, reuse it. Do not introduce a second broker.

If this change needs events and the workspace has no broker, plan Redis with the NestJS microservices Redis transporter. Record that choice in `design.md`. A backend change with no asynchronous consumers does not add Redis.

## Payload

- The producing service owns the event name, payload and version. Name events in the past tense for a completed business fact.
- Put a version on the payload. Consumers ignore unknown fields and reject an unsupported version.
- Do not publish domain entities, ORM models, HTTP DTOs or `Result` objects. Publish a dedicated payload.

## Consumers

- Consumers live in the consuming service's infrastructure. They invoke a use case. They do not import the producer's repositories or persistence.

## Impact and verification

- Impact lists every event consumer even when `pnpm nx graph` has no edge.
- Verification covers publish on the success path, no publish on a failed `Result`, consumer handling, duplicate delivery and an unsupported version. Use the real broker or a documented test double of that broker. An in-memory fake does not prove consumer wiring.

If Redis or the existing broker is unavailable, record the check as `BLOCKED`. Do not invent a passing event check.
