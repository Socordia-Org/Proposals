# Class Default Constructor

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Give a class without a declared constructor an implicit parameterless constructor, matching the behavior structs already have.

## Motivation

`Node::new()` on a class without a declared constructor currently reports that no constructor matches. Requiring an empty explicit constructor for every such class adds noise and blocks straightforward bootstrap code.

## Example Usage

```sc
public class Node {
    public prop Value: i32 { get; set; }
}

let node = Node::new();
```

## Definition

```sc
public class <Name> {
    <fields-and-members>
}
// when no constructor is declared, <Name>::new() is available
```

## Behavior

- A class with no explicit constructor receives an implicit parameterless constructor with the same accessibility as the class.
- The implicit constructor initializes fields to their default values or declared defaults before member initializers run.
- If the class declares any constructor, no implicit parameterless constructor is added.
- Primary constructors and constructors inherited or required by a base class follow normal constructor rules. A base class without a parameterless constructor does not make `Class::new()` invalid: the generated constructor prefers a parameterless base constructor, and otherwise calls the shortest available base constructor with default argument values (or the base arguments written on the class header).
- Metadata emits the constructor so C# and reflection consumers can create the type.
- Existing explicit constructors and struct behavior are unchanged.

## Alternatives

Always require an explicit constructor, or initialize via object initializers only. Matching structs and C# class behavior is familiar and removes unnecessary code.

## Impact

- Compiler: constructor synthesis, base-constructor validation and metadata emission.
- LSP: completion for `new()` and constructor diagnostics.
- Tests: implicit constructor, field defaults, base-class requirements, explicit constructor interaction and reflection visibility.

## Open Questions

- Decided: the implicit constructor is not virtual, because the runtime has no virtual constructors. It is public in metadata with the accessibility of the class, as C# does, so C# and reflection consumers can create the type.
- Classes with `required` members are decided in [required-members](../../draft/types/required-members.md).
