# SpecialCase Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin for the Special Case pattern: expose named factories for valid exceptional variants that implement the same contract as ordinary instances.

## Motivation

A guest membership should use the same pricing interface as a regular membership but have explicit guest pricing, not a null value or a fake member identifier.

## Example Usage

```sc
// Proposed usage with a host-defined Guest variant:
let membership = Membership::Guest();
let price = membership.PriceFor(order);
```

### Additional Example

Guest pricing and member pricing use the same contract.

```sc
let guest = Membership::Guest();
let guestPrice = guest.PriceFor(order);
let memberPrice = signedInMember.PriceFor(order);
```

## Definition

```sc
class <type> includes SpecialCase(<variant>, ...) { ... }
// Each named factory returns the shared domain contract.
// The host supplies variant construction and domain behavior.
```

## Behavior

- Generate a named factory for each explicitly declared variant. Each factory delegates to its corresponding host hook.
- Ordinary instances and special cases satisfy the same contract, so callers need not test for a sentinel before invoking domain operations.
- Do not infer neutral behavior, reuse instances implicitly, or convert null into a special case.
- Diagnose duplicate names, factory collisions, and hooks incompatible with the shared contract.

## Alternatives

Use dedicated types and write factories by hand. Prefer that approach when the mixin would remove little boilerplate. A Null Object is appropriate only when behavior is genuinely neutral.

## Impact

- BaseLib: opt-in factory generation, not generation of business rules.
- Compiler and LSP: verify that templates can express the variant selection, hook binding, and generated member discovery. No SDK changes proposed.
- Tests: ordinary and guest values used through the same contract, distinct variant behavior, and diagnostics for duplicate names or invalid hooks.

## Open Questions

- Can existing mixin arguments express variant lists and hook mappings cleanly?
- Is factory generation alone enough to justify a reusable mixin?
