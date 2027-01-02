# Default Interface Methods

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow interface members to provide default implementations that implementing types inherit unless they override them.

## Motivation

Interfaces with many members force every implementation to provide boilerplate, including members that have a natural default. Default methods let interfaces evolve without breaking existing implementers.

## Example Usage

```sc
public interface ILogger {
    func Write(message: string);

    func Info(message: string) {
        Write("[INFO] " + message);
    }
}
```

## Definition

```sc
interface <Name> {
    func <Member>(<parameter>: <Type>): <Return>;
    func <Member>(<parameter>: <Type>): <Return> { <body> }
}
```

## Behavior

- An interface method with a body has a default implementation; implementing types inherit it unless they declare a matching implementation.
- Implementations from a type take precedence over defaults; `base`/interface-qualified calls dispatch to the selected interface member.
- Default methods can call other abstract or default interface members through the interface receiver.
- A type implementing an interface with defaults still satisfies the interface even if it does not implement defaulted members.
- Default methods cannot declare instance fields; state must live in implementing types.
- CLR metadata marks defaulted methods as virtual on the interface with a method body.

## Alternatives

Abstract base classes force single inheritance; extension methods cannot be overridden polymorphically. Default methods preserve interface multiple inheritance.

## Impact

- Compiler: interface member parsing, default method bodies, dispatch and metadata.
- LSP: completion, override hints and go-to-implementation.
- Tests: inherited defaults, overrides, multiple interfaces, diamond resolution and C# interop.

## Open Questions

- How are conflicting defaults from multiple interfaces diagnosed?
- Should `override` be required when redeclaring a default member?
