# Base Integer Operators

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Extend mixed operators between `System.Numerics.BigInteger` and the integer types in `Socordia.Base`, written once with `implement System.Numerics.BigInteger with i8..u64`.

## Motivation

`Extensions/BigInteger.scs` covered only `i32` and `i64`, so `bigInteger + small` failed for `i8`, `i16` and the unsigned types. A single `implement ... with` block over a type range makes the signed coverage complete and removes the hand-written copies.

## Example Usage

```sc
import System.Numerics;
import Socordia.Base;

let big: BigInteger = BigInteger::new(10);
let result = big + 3;
let unsignedResult = big + 3u;
```

## Definition

```sc
// One copy per <integer-type> in the range i8..u64:
implement System.Numerics.BigInteger with i8..u64 {
    operator func <op>(lhs: BigInteger, rhs: SELF) -> BigInteger
    operator func <op>(lhs: SELF, rhs: BigInteger) -> BigInteger
}
```

## Behavior

- Mixed `add`, `sub`, `mul`, `div`, `mod`, `equality`, `inequality`, `less_than`, `greater_than`, `less_equal` and `greater_equal` operators are emitted for every supported integer type.
- Each operator converts the integer operand to `BigInteger` and delegates to the existing `BigInteger` operator, preserving signed/unsigned semantics.
- `BigInteger::new(u8|u16|u32|u64)` preserves unsigned values without sign extension, so `u8`, `u16`, `u32` and `u64` are all covered directly.
- The operators are written once in `BigInteger.scs` with `implement ... with i8..u64`. The range expands to one copy per type, with `SELF` set to that type. No generator is used.
- Existing i32/i64 signatures remain source-compatible.

## Alternatives

Hand-write all combinations, which is what the file did before, or write runtime generic helpers. The range form keeps the overloads explicit for overload resolution and needs no generator.

## Impact

- Standard Library: `Extensions/BigInteger.scs` written with `implement System.Numerics.BigInteger with i8..u64`.
- Compiler/backend: no blocker remains for `BigInteger::new(...)`. Separate from this proposal, implicit widening of `u8`/`u16`/`u32` to `i64`/`u64` is still disabled in `ConversionRules.CanEmitWidening` because `CreateConvert` fails IR verification on 64-bit targets (`Return value must match the method signature (at ret)`).
- Tests: `ExtensionMethodTests` compiles and runs mixed expressions and comparisons covering `i8`, `i16`, `i32`, `i64`, `u8`, `u16`, `u32` and `u64`, including boundary values.

## Open Questions

- The remainder operator (`mod`, `%`) is included here: `big % 3` is covered for `i8` to `u64`, and the tests `modInt` and `modU32` check it.
- All unsigned types (`u8`, `u16`, `u32`, `u64`) are covered directly via `BigInteger::new(...)`. Implicit widening of unsigned integers to `i64`/`u64` and `decimal` remains a separate backend fix.
