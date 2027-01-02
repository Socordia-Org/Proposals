# Short-Circuit Boolean Operators

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`&&` and `||`, and their word forms `and` and `or`, evaluate the right-hand side only when the left-hand side does not decide the result. `!` on a `bool` is a logical negation.

## Motivation

Guards such as `value != 0 && 100 / value > 10` must not evaluate the division when the first check fails.

## Example Usage

```sc
if (value != 0 && 100 / value > 10) {
    print("large");
}

let ok = a == b and c != d;
```

## Definition

```sc
<bool> && <bool>
<bool> || <bool>
<bool> and <bool>
<bool> or <bool>
!<bool>
```

## Behavior

- The right-hand side runs only if the left-hand side does not decide the result.
- Precedence follows C#: `&&` binds tighter than `||`, and comparisons bind tighter than both.
- `a == b && c != d` reads as `(a == b) && (c != d)`.
- `!` on a `bool` is a logical negation, while `!` on an integer stays bitwise.

## Alternatives

Non-short-circuit operators. These evaluate both sides and can crash on guards.

## Impact

- Compatibility: `!` on a `bool` was bitwise before and now behaves logically.
- Compiler: `Utils.Values.CreateShortCircuit` and `BinaryOpPrecedences`.
- LSP: the operators are part of the grammar.
- Tests: `BooleanOperatorTests`, `ConditionTests`.

## Open Questions

- None for the implemented forms.
