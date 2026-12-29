# Required Members

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A member marked `required` must be initialized when an object is created. Object initialization after `Type::new()` assigns those members in source order.

## Motivation

Constructors that take many optional values are hard to read. Required members let a type state which values it cannot be created without, and the compiler reports a missing one at the creation expression.

## Example Usage

```sc
public class Endpoint {
    public required prop Host: string { get; init; }
}

let endpoint = Endpoint::new() { Host = "localhost" };
```

## Definition

```sc
required prop <name>: <type> { get; init; }
<Type>::new(<arguments>) { <member> = <value>, ... }
```

## Behavior

- `init` says when a member may be written. `required` says that it must be written when the object is created.
- Object initialization follows the constructor call, runs it once, and evaluates the entries in source order.
- The first stage supports classes: visible writable instance fields and properties with `init` or `set`, including required members inherited from a base class.
- A type error, a duplicate entry, and each missing required member are reported at the creation expression.
- `required` does not guarantee a non-null value or a value different from `default`.
- Callers must initialize all required members, unless the chosen constructor carries the .NET `SetsRequiredMembersAttribute`.
- For Socordia constructors, the attribute is emitted only after every normal exit path has been checked.

## Alternatives

Only constructor parameters. These do not show which members an object needs when it is created through an initializer.

## Impact

- Compiler: a check at object creation, and the `SetsRequiredMembers` attribute.
- LSP: completion offers missing required members first.
- Tests: missing, inherited and fully initialized members, plus C# interop in both directions.

## Open Questions

- Does `init` need its own stage before `required` works?
