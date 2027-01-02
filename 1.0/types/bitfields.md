# Bitfields

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Implement code generation and runtime behavior for the already parsed `bitfield` declaration.

## Motivation

The parser accepts bitfield declarations but the compiler does not produce usable values. Bitfields describe compact flag sets and are useful for low-level and bootstrap code.

## Example Usage

```sc
bitfield Flags {
    Read = 1,
    Write = 2,
    Execute = 4
}

let flags = Flags::Read | Flags::Write;
```

## Definition

```sc
bitfield <Name> {
    <Member> = <literal>,
    ...
}
```

## Behavior

- Each member is a named constant bit value usable in expressions and flag combinations.
- Values must be integer literals; duplicates or out-of-range values are diagnosed.
- The underlying representation is a fixed integer type chosen by the compiler unless an explicit type is added later.
- Generated metadata exposes the bitfield as an enum-like type usable from C# and reflection.
- Operators required for flag composition follow the existing integer and bitwise rules; missing combinations are diagnosed, not silently converted.

## Alternatives

Plain constants, enums with explicit powers of two, or an external library. A language bitfield provides a named type and compile-time checking.

## Impact

- Compiler: semantic binding, representation, constant emission and operator conversion.
- LSP: hover, completion, go-to-definition and diagnostics for members.
- Tests: declaration diagnostics, flag combinations, metadata visibility and cross-assembly use.

## Open Questions

- Should an underlying integer type be explicitly selectable?
- Should bitfield values support `none` or a zero member?
