# Spread In Collection Literals

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

`..source` inside an array literal inserts the elements of a sequence at that position. Single values and several spreads can be mixed.

## Motivation

Combining arrays currently needs temporaries and loops. A spread expresses the combination in one literal.

## Example Usage

```
let all: i32[] = [0, ..first, ..second, 99];
let values = [..(1..4), 10];
```

## Definition

```
[<element>, ..<source>, ...]
```

## Behavior

- `..source` is a spread only at the start of a list entry. `1..4` on its own stays a range.
- In `[..(1..4)]`, the inner range is the source of the outer spread.
- The first stage supports arrays as the result and one-dimensional arrays or `IEnumerable<T>` as sources.
- Normal implicit conversions apply to the target element type.
- Without a target type, the element type is determined from single values and spread element types by the rules for ordinary literals. When no unique type exists, an explicit type is required.
- Entries are evaluated from left to right. Each source is evaluated once and enumerated completely before the next entry is evaluated. The result is a materialized array, not a deferred query.
- Empty sources add nothing. The enumerator is released on errors too.
- Multidimensional arrays and asynchronous sources are not accepted at first.
- An error in a source is reported at the spread entry.

## Alternatives

A dedicated concatenation function. This would not cover single values mixed into the literal.

## Impact

- Compatibility: `..` at the start of a list entry was not valid before.
- Compiler: literal lowering that counts and copies the elements.
- LSP: after `..`, the expected sequence type is considered. Ranges written normally are not reinterpreted.
- Tests: order with side effects, single enumeration, empty sources, implicit element conversion, and a faulty source reported at the spread entry.

## Open Questions

- Should a spread be allowed in an expression that is not a literal, for example as an argument?
