# Memory Unions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A union with a block body declares overlapping fields, as in C. The number after `=` is the field offset, and fields with the same offset share memory.

## Motivation

Interop with native data layouts often needs overlapping fields, for example to read the same bytes as a whole value or as parts.

## Example Usage

```sc
public union Color {
    let value: u32 = 0;
    let mut R: u8 = 0;
}
```

## Definition

```sc
union <Name> {
    let <name>: <type> = <offset>;
}
```

## Behavior

- The number after `=` is the field offset, not an initial value. Without a number the offset is 0.
- Fields with the same offset share memory, and fields with different offsets lie apart in the same struct.
- The compiler emits an explicit-layout value type.
- The type gets a parameterless constructor and a constructor that takes the fields.
- Only fields are allowed in the body, and offsets must be non-negative integer literals.

## Alternatives

Use a struct with an explicit layout attribute written by hand. This is not expressible in the language.

## Impact

- Compatibility: the brace form of `union` is new in this version.
- Compiler: `UnionDeclarationParser` and `CollectUnionsListener.EmitMemoryUnion`.
- LSP: the members are listed in the union body.
- Tests: `MemoryUnionTests`.

## Open Questions

- A union with a mix of memory fields and case types is not defined.
