# Shift, Power And Bit Operators

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-18

## Summary

`<<` and `>>` shift an integer, `**` raises a number to a power, and `&`, `|` and `^` combine the bits of two integers. A type can overload `<<`, `>>` and `**` with `operator func`.

## Motivation

Flags, hash functions, bit masks and parsers need shifts and bit operators. Before, `a & 1` failed with "Unsupported binary operator" and `1 << 2` was not parsed at all. `**` had a token and a precedence, but no meaning.

## Example Usage

```sc
let mask = 1 << 4;
let high = value >> 8;
let flags = read | write;
let square = side ** 2;

implement Bits {
    operator func left_shift(lhs: Bits, count: i32) -> Bits { ... }
    operator func power(lhs: Bits, exponent: i32) -> Bits { ... }
}

let shifted = bits << 1;
```

## Definition

```sc
<integer> << <i32>
<integer> >> <i32>
<number> ** <number>
<integer> & <integer>
<integer> | <integer>
<integer> ^ <integer>
```

Operator names for `operator func` and their .NET names:

| Operator | Name | .NET name |
| --- | --- | --- |
| `<<` | `left_shift` | `op_LeftShift` |
| `>>` | `right_shift` | `op_RightShift` |
| `**` | `power` | `op_Exponentiation` |

Precedence, from the loosest: comparison, `as`, `..`, `<<` `>>`, `+ -`, `* / %`, `** ^`.

## Behavior

- `<<` and `>>` have the type of their left side. The count is an `i32`; a wider count is an error and is not narrowed.
- `>>` keeps the sign of a signed value and fills an unsigned value with zeros.
- The lexer reads `<<` and `>>` as two single tokens, because a type such as `List<List<i32>>` closes with two `>`. The expression parser joins two that touch, so `a < < b` is not a shift.
- A number followed by two touching `<` is a shift, not a unit (`5<m>`), so `1 << 2` works.
- `**` on floats calls `Math.Pow` and gives an `f64`. On `i32` and `i64` it uses an exact integer power by repeated squaring, keeps the type of the base and wraps like `*`. A negative integer exponent is an error at run time.
- `**` on other numbers, such as `u32`, is reported as an error.
- `&`, `|` and `^` take two operands of the same integer type, or two `bool` values.
- `~` on an integer flips every bit and keeps the type of the operand, so `~5` is `-6` as an `i32` and `250` as a `u8`. On a `bool` the logical `!` is used instead.
- A type with an operator of its own is asked first, so `BigInteger` uses its own `<<` and `>>`.
- The operand types of an overload are matched exactly, as for `+`.

## Alternatives

- **Shift count of any integer type.** C# narrows the count silently. Here a wider count is an error, so no value changes without being written.
- **`**` for floats only.** Integer powers through `Math.Pow` lose digits above 2^53.
- **A `pow` function instead of an operator.** The token and precedence already existed, and the operator reads like the notation.

## Impact

- Compatibility: `**` and the bit operators were not usable before. Precedence values moved up by one above `Range`, which only matters to code that reads the enum numbers.
- Compiler: `Expression` (joins the shift, `ShiftAt`), `Parser.Expressions` (unit check), `BinaryOpPrecedences`, `Utils.Values` (`CreateShift`, `CreatePower`, bitwise branch), `OperatorOverloadingHelpers` and `OperatorNames`. The runtime gets `IntegerPower`.
- LSP: the formatter treats `**`, `<<` and `>>` as one operator each, and the TextMate grammar highlights them as operators. Covered by `DocumentFormattingTests`.
- Tests: `ExtensionMethodTests` (fixture `shift-power-operators`) covers shifts, signs, precedence, nested generics, power and overloads on a struct and on `BigInteger`.

## Open Questions

- Should `**` accept `u32`, `u64` and smaller types? They need the zero-extension that Cilica does not emit yet.
- Should `&` and `|` bind tighter than `==`, as in C#? Today they bind looser, which the precedence table already did before this change.
- Should compound forms `<<=`, `>>=`, `**=` and `&=` exist?
