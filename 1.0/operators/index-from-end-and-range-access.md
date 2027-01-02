# Index From End And Range Access

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Support `^1` index-from-end expressions and range access on sequences while keeping existing range values and `for` ranges unchanged.

## Motivation

Indexing from the end currently needs manual length arithmetic, and slicing syntax differs from the existing range value model. These forms make sequence access concise without changing loop ranges.

## Example Usage

```sc
let last = values[^1];
let middle = values[1..^1];
```

## Definition

```sc
<expression>[^<offset>]
<expression>[<start>..<end>]
```

## Behavior

- `^n` denotes an offset from the end: `^1` is the final element, `^0` is invalid for indexing.
- Arrays, strings and sequence types with an indexer or range accessor support the operators.
- A range access returns the type defined by the sequence's range accessor; arrays return a slice/view according to the existing range value contract.
- Bounds are checked at runtime with the same error behavior as ordinary indexing.
- Existing `for` ranges and `Range` values keep their current semantics; range access does not reinterpret them.
- Custom types opt in through the existing indexer/range protocol rather than compiler special cases.

## Alternatives

Library methods such as `GetLast` or `Slice`, or lowering all ranges through user functions. The syntax matches familiar indexing while reusing the existing range types.

## Impact

- Compiler: index-from-end and range-index parsing, binding and checking.
- LSP: syntax highlighting, hover and completion for sequence members.
- Tests: arrays, strings, custom indexers, empty ranges, bounds errors and unchanged `for` range behavior.

## Decisions

- String slicing returns a `string`.
- `^n` is only valid in an index position. It is not an `Index` value on its own.
- Ranges on a user type use an indexer that takes a `System.Range`. Without one, the compiler reports an error.
