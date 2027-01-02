# Default Literal

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`default` produces the default value of a type. Without a type it takes the type of the place it is stored in, and `default(Type)` names the type explicitly.

## Motivation

Writing the zero value of a type explicitly is verbose, and the target type is often already known from the declaration.

## Example Usage

```sc
let count: i32 = default;        // 0
let point: Point = default;      // zeroed struct
let label = default(string);     // none for a reference type
```

## Definition

```sc
default
default(<Type>)
```

## Behavior

- Without a type, the expected type of the declaration or the return type is used.
- A type with a `default` operator uses that operator.
- A struct gets its zeroed value, because it is a value type.
- A reference type gets `none`.
- Without a known type, the compiler asks for `default(Type)`.

## Alternatives

Require the type every time. This is more verbose and was not chosen.

## Impact

- Compatibility: `default(Type)` was supported before, and the untyped form is new.
- Compiler: `Utils.CreateDefault` and `VariableDeclarationListener`.
- LSP: `default` is offered in completion.
- Tests: `DefaultLiteralTests` and `StructValueTypeTests.Default_IsTheZeroedValue`.

## Open Questions

- None for the implemented forms.
