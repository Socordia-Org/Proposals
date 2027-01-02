# Sealed Classes With Assembly Inheritance

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `sealed` modifier stops a class from being inherited. Inheritance is checked against visibility, so a class that is `internal` can be inherited inside its assembly and used, but not inherited, from outside.

## Motivation

Classes that are not meant to be extended should say so. Without a check, the base class can be inherited from anywhere, which makes later changes harder.

## Example Usage

```sc
public sealed class Token {
    let Text: string;
}

internal class Helper {
    let Value: i32;
}
```

## Definition

```sc
sealed class <Name> { ... }
```

## Behavior

- `sealed` sets `TypeAttributes.Sealed`.
- A class declared as sealed, or not inheritable from outside its assembly, cannot be used as a base class. The error names the base class and the assembly.
- Inheritance inside the same assembly stays allowed.
- A `public` class with an `internal` constructor can be used from outside but not inherited.
- `abstract sealed` is an error, because the class could then be neither inherited nor instantiated. The exception is a `static` class, which already uses `Sealed | Abstract`.
- `internal` maps to `TypeAttributes.NotPublic` as it does today.
- Available from the language version in which the feature is introduced (see the language versions proposal).

## Alternatives

Only `internal` for the same effect. This cannot express a class that is visible but not extensible.

## Impact

- Compiler: a new modifier, and an inheritance check that considers visibility.
- LSP: `sealed` is offered as a modifier, and a diagnostic is shown at the base type.
- Tests: inheritance inside one assembly compiles, inheritance from a sealed class is an error, a public class with an internal constructor cannot be inherited from outside, and `abstract sealed` is an error unless the class is `static`.

## Open Questions

- Should `sealed` on a member also be supported?
