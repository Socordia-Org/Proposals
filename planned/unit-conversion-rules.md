# Unit Conversion Rules

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Open cases of the unit conversion rules: ambiguous conversion paths are an error, casts between a unit and a non-unit become possible, division of two units produces a `_Per_` type, and the precision of conversions is decided.

## Motivation

Several cases are currently silently resolved or rejected without a reason. Each needs a clear rule so the result does not depend on order.

## Example Usage

```sc
let speed = 100<km> / 2<h>;     // km_Per_h
let meters = 1 as unit m;       // planned: a cast from a number to a unit
```

## Definition

No new syntax beyond the existing unit syntax. Division of units follows the naming of `km/h`.

## Behavior

- Ambiguous paths: when two conversion paths of equal length exist, the first one wins today. ADR 0003 requires an error. This is not yet tested.
- Casts between a unit and a non-unit are not possible today: `1 as unit m` reports "Cannot cast 'Int32' to 'M'". A cast should be defined.
- Division of two units (`a / b`) should produce a `_Per_` type, matching the existing spelling `unit km/h`.
- Precision: `double` or `decimal` for conversions is not decided. `decimal` is available as a primitive type since issue #220.

Guidance for the open cases is in ADR 0003.

## Alternatives

Reject all open cases until they are decided. This leaves the most common conversions unusable.

## Impact

- Compiler: rule path search, division and cast handling.
- LSP: the division result is shown as a type.
- Tests: an ambiguous path is an error, a unit cast works, division of two units produces the named type.

## Open Questions

- Should conversions use `double` or `decimal` internally?
- Is the `_Per_` name stable across libraries?
