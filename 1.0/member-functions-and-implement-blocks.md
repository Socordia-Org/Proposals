# Member Functions And Implement Blocks

Status: Accepted
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

Members can be declared in a `class` or `struct` body, or in an `implement` block that adds members to an existing type. Calls through an instance reach these members.

## Motivation

Some members belong in the type, others are added later, for example to a type from a referenced library. `implement` covers both cases.

## Example Usage

```
implement System.String {
    func Shout() -> string {
        return self.ToUpper() + "!";
    }
}

let loud = "hello".Shout();
```

## Definition

```
implement <Type> {
    func <name>(<parameters>) -> <type> { <body> }
}
```

## Behavior

- A member in an `implement` block becomes a method of the target type when the type is of the same assembly. For a type of another assembly, a function becomes an extension method (see the `extension-methods` proposal).
- Calls, field access and assignment work through an instance.
- Members in a class or struct body are attached to the type.
- An `implement` block can extend a type the program does not declare, such as a BCL type.
- `self` refers to the current instance, and `super` to the base class.

## Alternatives

Only allow members in the type body. This would prevent extending types from other libraries.

## Impact

- Compatibility: members in `implement` blocks were supported before.
- Compiler: `CollectImplementationsListener` and `CollectTypeMembersListener`.
- LSP: members appear on the target type.
- Tests: `InstanceMethodTests`, `FieldAccessTests` and `OverrideTests`.

## Open Questions

- None for the implemented forms.
