# Ranges As Values

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A range can be stored as a value. `let values = 1..4;` creates an `i32[]` containing the values of the range.

## Motivation

Ranges are useful outside of loops, for example to build a fixed set of values or to pass a sequence to a function.

## Example Usage

```sc
let values = 1..4;       // 1, 2, 3, 4
let short = 1..<4;       // 1, 2, 3
let down = 4..1;         // 4, 3, 2, 1
let empty = 2..<2;       // no elements

let count = values.Length;
let first = values[0];
```

## Definition

```sc
let name = lower..upper;
let name = lower..<upper;
```

## Behavior

- The result is an array of the same element type as the bounds.
- The direction follows the order of the bounds.
- `Length` and indexing work as on any array.
- Both bounds are read once.

## Alternatives

A separate range type. It was not chosen because arrays already support `Length`, indexing and iteration, so no new type is needed.

## Impact

- Compatibility: a range in value position was not valid before.
- Compiler: `CreateRangeArray` fills the array in a counting loop.
- LSP: the range is typed as an array.
- Tests: `RangeValue_KeepsTheDirectionOfTheBounds` and `Range_IsAnArrayOfTheValues`.

## Open Questions

- Should ranges over non-integer types be supported later?
