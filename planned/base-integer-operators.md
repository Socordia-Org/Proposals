# Base Integer Operators

Status: Accepted\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Extend mixed operators between `System.Numerics.BigInteger` and the integer types in `Socordia.Base`, written once with `implement System.Numerics.BigInteger with i8..i64`.

## Motivation

`Extensions/BigInteger.scs` covered only `i32` and `i64`, so `bigInteger + small` failed for `i8`, `i16` and the unsigned types. A single `implement ... with` block over a type range makes the signed coverage complete and removes the hand-written copies.

## Example Usage

```sc
import System.Numerics;
import Socordia.Base;

let big: BigInteger = BigInteger::new(10);
let result = big + 3;
let unsignedResult = big + 3u32;
```

## Definition

```sc
// One copy per <integer-type> in the range i8..i64 (later i8..u64 once the backend allows it):
implement System.Numerics.BigInteger with i8..i64 {
    operator func <op>(lhs: BigInteger, rhs: SELF) -> BigInteger
    operator func <op>(lhs: SELF, rhs: BigInteger) -> BigInteger
}
```

## Behavior

- Mixed `add`, `sub`, `mul`, `div`, `mod`, `equality`, `inequality`, `less_than`, `greater_than`, `less_or_equal` and `greater_or_equal` operators are emitted for every supported integer type.
- Each operator converts the integer operand to `BigInteger` and delegates to the existing `BigInteger` operator, preserving signed/unsigned semantics.
- `u8`, `u16` and `u32` coverage depends on unsigned zero-extension being fixed in the backend. `u64` already converts to `BigInteger` and needs no extra operator.
- The operators are written once in `BigInteger.scs` with `implement ... with i8..i64`. The range expands to one copy per type, with `SELF` set to that type. No generator is used.
- Existing i32/i64 signatures remain source-compatible.

## Alternatives

Hand-write all combinations, which is what the file did before, or write runtime generic helpers. The range form keeps the overloads explicit for overload resolution and needs no generator.

## Impact

- Standard Library: `Extensions/BigInteger.scs` written with the range form.
- Compiler/backend: requires unsigned widening fix for `u32`/`u64`.
- Tests: compile and run mixed expressions for every integer type, including overflow-free conversion and comparisons.

## Open Questions

- The remainder operator (`mod`, `%`) is included here: `big % 3` is covered for `i8` to `i64`, and the test `modInt` checks it.
- Which smaller types can be covered before unsigned zero-extension is fixed?
