# Multiple Variables In One Declaration

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `let` statement can declare several variables at once. The right-hand side can be a deconstructable value, a tuple literal, or a single value that is copied into every name.

## Motivation

Without this form, every name needs its own statement, which repeats the source expression and makes it harder to see that the values belong together.

## Example Usage

```sc
let (x, y) = point;      // Deconstruct(out x, out y) on the type of point
let (x, y) = (1, 2);     // tuple literal, each name gets its element
let (x, y) = 42;         // the same value is copied into every name
```

## Definition

```sc
let (name1, name2, ...) = expression;
```

## Behavior

- A deconstructable value calls its `Deconstruct` method. Names are bound in declaration order, one per `out` parameter.
- A tuple literal binds each name to the element at the same position.
- Any other value is copied into every name.
- Too many names for a `Deconstruct` method is an error at the declaration.
- A name bound through a type without `Deconstruct` is an error.
- A name that is not mutable cannot be assigned later.

## Alternatives

Separate `let` statements per name. This works but repeats the expression and does not show that the values belong together.

## Impact

- Compatibility: no existing syntax changes.
- Compiler: the deconstruction listener handles all three forms.
- LSP: hover and completion work on each name.
- Tests: `DeconstructionTests` covers all three forms and the error cases.

## Open Questions

- None for the implemented forms.
