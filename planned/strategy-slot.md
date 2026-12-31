# StrategySlot Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Implement the Strategy pattern with a replaceable strategy of a declared type.

## Motivation

Shipping calculations should switch algorithms without rebuilding the surrounding service.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class Shipping includes StrategySlot<T> { }
```

### Additional Example

Replace the pricing strategy without recreating the shipping service.

```sc
let standardPrice = shipping.Quote(parcel);
shipping.ReplaceStrategy(expressPricing);
let expressPrice = shipping.Quote(parcel);
```

## Definition

```sc
class <type> includes StrategySlot<T> { ... }
```

Require an initial strategy, expose the current strategy, and provide ReplaceStrategy(next).

## Behavior

- Reject null strategies. Each delegating operation uses the strategy it captured at entry. The mixin does not forward arbitrary interface methods or synchronize replacement.

## Alternatives

Store a strategy field manually in each service.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test initial strategy, replacement, and null rejection.

## Open Questions

- Should a variant select strategies by name?
