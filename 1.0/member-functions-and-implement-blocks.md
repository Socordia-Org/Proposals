# Member Functions And Implement Blocks

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Members can be declared in a `class` or `struct` body, or in an `implement` block that adds members to an existing type. Calls through an instance reach these members.

## Motivation

Some members belong in the type, others are added later, for example to a type from a referenced library. `implement` covers both cases.

## Example Usage

```sc
implement System.String {
    func Shout() -> string {
        return self.ToUpper() + "!";
    }
}

let loud = "hello".Shout();
```

## Definition

```sc
implement <Type> {
    func <name>(<parameters>) -> <type> { <body> }
}
```

## Behavior

- A member in an `implement` block becomes a method of the target type when the type is of the same assembly. For an enum of the same assembly, and for a type of another assembly, a function becomes an extension method (see `extension-methods.md`). An enum gets no instance members of its own; functions and properties in its `implement` block are emitted on a holder class.
- Calls, field access and assignment work through an instance.
- Members in a class or struct body are attached to the type.
- An `implement` block can extend a type the program does not declare, such as a BCL type, and an enum declared in the same compilation.
- Only functions, operators and properties can be added to an enum or a foreign type; a property needs its type and at least one accessor with a body.
- `self` refers to the current instance, and `super` to the base class.

## Alternatives

Only allow members in the type body. This would prevent extending types from other libraries.

## Impact

- Compatibility: members in `implement` blocks were supported before.
- Compiler: `CollectImplementationsListener` and `TypeMembers`, which the binder and the overload resolver use to find members.
- LSP: members appear on the target type.
- Tests: `InstanceMethodTests`, `FieldAccessTests`, `OverrideTests` and `ExtensionMethodTests` (enum and foreign extension members).

## Open Questions

- None for the implemented forms.
