# Numeric Literal Suffixes

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A numeric literal can carry a suffix that names its type, such as `1024us`, `1024l`, `1.5f` or `1.5m`. A suffix must directly follow the digits.

## Motivation

Literals of a specific type are needed for unsigned values, 64-bit values, single-precision floats and decimal values.

## Example Usage

```sc
let small: u16 = 1024us;
let big: i64 = 1024l;
let ratio: f32 = 1.5f;
let price: decimal = 1.5m;
```

## Definition

```sc
<digits><suffix>
<digits>.<digits><suffix>
```

## Behavior

- A suffix names the type of the literal, and the digits are checked against that type, not against `i32`. `4000000000l` is an `i64` and `18446744073709551615ul` is a `u64`.
- Digits that do not fit an `i32` are an error without a suffix.
- A value outside the range of the named type is an error, for example `300ub`.
- `f` produces an `f32` constant.
- `m` produces a `decimal` value. The digits are read with the invariant culture.
- A space between the digits and a following name is not a suffix, so `1 total` stays two tokens.

## Alternatives

Explicit casts only. This is verbose for common literals.

## Impact

- Compatibility: suffixes were parsed before, but several of them did not produce values. A number above `i32` with a wide suffix was rejected until 2026-12-18.
- Compiler: `Parser.Expressions` and `Utils.CreateLiteral`.
- LSP: the number rule recognizes the suffixes.
- Tests: `DecimalTests`, `FeatureTests`, the suffix range checks and the fixture `literal-suffix-wide`.

## Open Questions

- Decided with the maintainer: an integer converts implicitly to `decimal`, as in C#. The conversion from `decimal` to a numeric type stays explicit.
