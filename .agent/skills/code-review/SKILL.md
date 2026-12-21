---
name: code-review
description: Review Titan Fitness code for regressions, design, and readability. Use for code reviews, pull requests, and self-review whenever writing or changing application code, templates, styles, or tests.
---

# Titan Fitness code review

Read the requested diff or files and trace the affected behavior through callers, templates, services, and models. Check expected behavior first, including relevant edge cases such as missing member IDs, empty results, and pagination after filtering.

Apply every check below to the changes in scope. Raise a finding when you can explain the impact on behavior, usability, or maintenance. Keep optional style suggestions separate.

## Review checklist

- **Naming** — Use domain terms consistently across TypeScript, templates, and JSON contracts. Name actions with verbs and predicates with clear conditions. Prefer `pageNumber` over `p` when passing a value between layers. Check all bindings before renaming a public member.
- **SOLID**
  - **Single responsibility** — Keep view state and event handling in components. Keep domain rules and data updates in the owning feature service.
  - **Open/closed** — Look for repeated branches that must change together whenever a plan or status is added. Extract a shared rule when that duplication creates a real maintenance cost.
  - **Liskov substitution** — Check that alternative implementations preserve accepted inputs, return values, error behavior, and observable contracts relied on by callers.
  - **Interface segregation** — Give consumers the smallest useful contract. A dialog that only displays a member name and ID should not require a complete editable member.
  - **Dependency inversion** — Keep business decisions independent of UI and storage details. Use Angular injection for collaborators and introduce an abstraction when a real dependency boundary warrants it.
- **Law of Demeter** — Look for callers that reach through collaborators to control their internals. If several components set search and page signals together, consider a service operation that resets pagination when the search changes. Reading plain model fields or chaining array transformations alone is fine.
- **Formatting** — Respect project formatter settings where present. Otherwise follow nearby conventions for indentation, spacing, imports, and template layout. Keep unrelated formatting out of the diff.
- **Comments** — Explain non-obvious constraints, decisions, or workarounds. Check that comments still match the code. Remove stale explanations and favor clearer names over comments that repeat the implementation.
- **Functions** — Check for a clear purpose, explicit inputs and results, visible side effects, and understandable control flow. Verify early returns, missing values, and failure paths. Split functions when distinct responsibilities make them hard to reason about.
- **Classes** — Check cohesion, visibility, and ownership of mutable state. Keep the public API focused and ensure subscriptions and other resources follow the owning class's lifecycle.
- **Objects** — Check types, required fields, valid state transitions, and reference sharing. Preserve model invariants during partial updates. Use fresh object or array references for signal updates when consumers depend on change notifications.

## Finish the review

- For a review request, report findings in order of severity with file and line, triggering scenario, consequence, and a focused fix. Leave files unchanged unless edits were requested.
- For implementation work, address issues introduced by the change and recheck the final diff. Keep unrelated refactoring outside the task.
- Verify affected behavior with focused checks. For Angular code changes, run `npm run build` when feasible and exercise the relevant user flow when needed. State what was verified and any remaining gaps. If no actionable findings remain in a requested review, say so.
