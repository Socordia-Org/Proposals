# Class Inheritance, Super And Self

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A class lists its base class and interfaces after `:`, as in C#. Inside an instance member, `self` refers to the current instance and `super` to the base class.

## Motivation

Inheritance and explicit access to the instance and the base class are needed for overriding and for code that reads clearly when a parameter hides a field.

## Example Usage

```sc
class StringBox : BaseBox<string>, IBox<string> {
    override func ToString() -> string {
        return "box: " + super.ToString();
    }

    func Reset() -> none {
        self.Value = "";
    }
}
```

## Definition

```sc
class <Name> : <BaseClass>, <Interface>, ... { <members> }
super.<member>
self.<member>
```

## Behavior

- The base class can be generic.
- Fields and methods of the base class are found through the type specification.
- `super.Method()` calls the base method directly and bypasses overrides in the current class.
- `super` also reaches `System.Object`.
- `self` can be passed as a value or returned.
- `self` and `super` are errors in static members, and `self` cannot be assigned.

## Alternatives

Use `base` as in C#. `super` was chosen to match the other keywords of the language.

## Impact

- Compatibility: `extends` and `implements` are no longer keywords.
- Compiler: `BaseTypeForSuper`, `CreateSelf` and `CallExpressionListener`.
- LSP: `self` and `super` are offered in completion.
- Tests: `ClassInheritanceTests`, `TypeBodyMemberTests`, `SuperTests` and `SelfTests`.

## Open Questions

- None. Virtual members declared in a class are covered by the override tests (`AbstractOverrideTests`, `OverrideTests`).
