# Specification Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin for the Specification pattern: express a business rule as a reusable predicate and compose it with other rules.

## Motivation

A catalog may need to select products that are both available and eligible for a discount without duplicating either rule.

## Example Usage

```sc
// Given two specifications over Product:
let eligible = available.And(discountable);
let applies = eligible.IsSatisfiedBy(product);

let eligibleByOperator = available && discountable;
let excluded = !eligibleByOperator;
```

### Additional Example

Compose two rules and negate the result to select products outside that combined rule.

```sc
let excluded = available.And(discountable).Not();
let excludeProduct = excluded.IsSatisfiedBy(product);
```

## Definition

```sc
class <type> includes Specification<T> { ... }
// Host supplies IsSatisfiedBy(value: T) -> bool.
// Proposed combinators: And(other), Or(other), Not().
```

## Behavior

- Compose specifications over the same input type without evaluating them until `IsSatisfiedBy` is called.
- Evaluate `And` and `Or` left to right with short-circuiting. `Not` evaluates its operand once and negates the result.
- `&&`, `||` and `!` overload composed specifications with the same operator names.
- Propagate predicate exceptions. Do not cache results or attempt query-provider translation.

## Alternatives

Compose plain predicate functions directly. Specifications give named domain rules a common contract and a discoverable composition API.

## Impact

- BaseLib: opt-in mixin and a shared representation for composed rules.
- Compiler and LSP: check generic mixin expansion and availability of the generated methods; no SDK changes proposed.
- Tests: nested composition, deferred evaluation, short-circuiting, and incompatible input types.

## Open Questions

- Should composed rules themselves support lightweight names for diagnostics?
- Should expression-tree translation be considered separately?
