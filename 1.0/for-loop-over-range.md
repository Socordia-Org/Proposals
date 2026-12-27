# For Loop Over A Range

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`for x in a..b` iterates over an inclusive range, and `for x in a..<b` iterates up to but excluding the upper bound. Both forms also work with a block-less body.

## Motivation

Counting loops are the most common loop shape. A dedicated range form keeps the bounds visible and avoids index arithmetic.

## Example Usage

```sc
let mut total = 0;

for x in 1..4 {
    total = total + x;      // runs for 1, 2, 3, 4
}

for y in 3..<1 {
    print(y);               // prints 3, 2
}
```

## Definition

```sc
for name in lower..upper statement
for name in lower..<upper statement
```

## Behavior

- Both bounds are evaluated once, in source order.
- The direction follows the order of the bounds: `4..1` counts down.
- `..` includes the upper bound, `..<` excludes it.
- Equal bounds run once with `..` and never with `..<`.
- `break`, `continue` and labels work as in other loops. `continue` goes to the step, not the condition.
- A loop over a written range does not allocate an array.
- Bounds must be integers. A non-integer bound is an error before any code is emitted.
- The loop variable cannot reuse a name that is already in scope.

## Alternatives

`Enumerable.Range` from LINQ. It was rejected because the compiler emits IL directly and should not add a LINQ dependency to the output.

## Impact

- Compatibility: no existing syntax changes.
- Compiler: `ForStatementListener` lowers the loop into a counter.
- LSP: the bounds and the loop variable are resolved like any other expression.
- Tests: `ForLoopTests` covers ascending and descending ranges, equal bounds, `break`, `continue`, single evaluation of bounds, nesting, labels and the error cases.

## Open Questions

- None for the implemented forms.
