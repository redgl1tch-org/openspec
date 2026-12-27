export function filledApprovals(put: (file: string, text: string) => void): void {
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', `# Scope Approval

## Decision
approved

## Approved by
Example reviewer

## Scope
Email update for the current customer.

## Date
2026-12-19

## Renewal
`);
  put('implementation-approval.md', `# Implementation Approval

## Decision
approved

## Approved by
Example reviewer

## Plan
Record the email checks.

## Date
2026-12-19

## Renewal
`);
}
