# Named Tuple Elements

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow tuple type and value syntax to name elements, such as `(x: 1, y: 2)` and `(x: i32, y: i32)`.

## Motivation

Positional tuple access (`item.1`) is hard to read. Named elements document intent and let tools suggest meaningful members while preserving the lightweight value tuple representation.

## Example Usage

```sc
let point: (x: i32, y: i32) = (x: 1, y: 2);
let sum = point.x + point.y;
```

## Definition

```sc
(<name>: <Type>, ...)
(<name>: <expression>, ...)
```

## Behavior

- Named tuple types and tuple literals must use matching names when both are present; inferring names from a literal into a target type follows the usual conversion checks.
- Named elements are accessed by name; positional access remains available for compatibility.
- Tuple equality and conversion depend on element types in order; differing element names do not change runtime representation.
- Duplicate element names and duplicate positional indices are compile-time errors.
- Names are metadata annotations erased at runtime; reflection sees the underlying value tuple shape.
- Assigning a tuple with different names to a typed variable uses target-typed naming rules or reports a clear mismatch.

## Alternatives

Small record types or structs with fields. Named tuples keep concise syntax for local and return values without declarations.

## Impact

- Compiler: tuple syntax, name binding, access and conversion rules.
- LSP: named member completion, hover and rename on tuple elements.
- Tests: literal inference, typed declarations, positional compatibility, metadata shape and duplicate-name errors.

## Open Questions

- Should tuple element names participate in conversion compatibility?
- Should names be preserved in generic tuple types?
