# Named Tuple Elements

Status: In Progress\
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
- Element names take part in conversion: `(x: i32, y: i32)` and `(i32, i32)` are incompatible, and so are tuples with different names. Element types are compared in order as well.
- Duplicate element names and duplicate positional indices are compile-time errors.
- Names are metadata annotations erased at runtime; the runtime representation stays the underlying value tuple shape, and reflection sees that shape.
- Assigning a tuple with different names to a typed variable uses target-typed naming rules or reports a clear mismatch.

## Alternatives

Small record types or structs with fields. Named tuples keep concise syntax for local and return values without declarations.

## Impact

- Compiler: tuple syntax, name binding, access and conversion rules.
- LSP: named member completion, hover and rename on tuple elements.
- Tests: literal inference, typed declarations, positional compatibility, metadata shape and duplicate-name errors.

## Open Questions

- Should names be preserved in generic tuple types?
- Completion, hover and rename on tuple elements are implemented. A rename of an element changes only the accesses of the same tuple variable.
- Parameters, fields and return values from the same compilation keep their names. Imported return values keep them through `TupleElementNamesAttribute`. Names on imported parameters and fields are not read yet.
- A named tuple literal passed to a parameter of a function of the same compilation must use the parameter's names. Arguments to imported functions are not checked yet, because their parameter names are not read at the call site.
- This proposal can move to `1.0/` or `experimental/` once the imported parameter names are done.
