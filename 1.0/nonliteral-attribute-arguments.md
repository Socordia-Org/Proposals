# Nonliteral Constant Attribute Arguments

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Extend attribute arguments to accept nonliteral constant expressions, especially enum values and named constants.

## Motivation

Attributes currently accept only literal arguments, so common metadata such as enum flags, constant fields and computed constant values must be written as raw primitives or duplicated. The compiler already tracks constant values.

## Example Usage

```sc
public enum Access { Read = 1, Write = 2 }

@Permission(Access.Read | Access.Write)
func <Name>() { }
```

## Definition

```sc
@<Attribute>(<constant-expression>, ...)
```

## Behavior

- An attribute argument must be a compile-time constant after constant folding: literals, enum members, constants, arithmetic, bitwise operations and conditionals over constants.
- The resulting value must be a valid attribute parameter type: primitive, string, enum, type, array of those, or `object` with a valid constant value.
- Invalid expressions report at the argument with the reason, not only a generic literal error.
- Enum values preserve their underlying enum type rather than degrading to an integer.
- Named attribute arguments follow the same constant rules and match constructor/property names.
- Runtime attribute reading sees the folded value in metadata.

## Alternatives

Require literals only, or add dedicated attribute syntax for enums. Constant expressions reuse the language's existing constant evaluation.

## Impact

- Compiler: constant folding for attribute arguments, validation and metadata emission.
- LSP: completion for enum/constant names inside attributes and diagnostics.
- Tests: enum flags, constants, arithmetic, named arguments, arrays and invalid non-constant values.

## Open Questions

- Should `typeof`-style type constants be accepted in the same expression grammar?
- Which constant forms are deferred to a later proposal?
- Named arguments are checked and folded at compile time, but not written to metadata yet, because Cilica cannot encode named arguments (`CustomAttrib.EncodeNamedArgs`).
- Completion inside an attribute offers enum members and immutable constants. Ordering after `Enum::Member |` (members of that enum first) is not done yet.
