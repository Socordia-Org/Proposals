# Interfaces

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

An `interface` declares abstract virtual members. A type that implements it provides the members, and a call through a variable of the interface type reaches the implementation.

## Motivation

Interfaces let code depend on a contract instead of a concrete type, which is needed for polymorphism and for implementing .NET interfaces.

## Example Usage

```sc
interface IShape {
    func Area() -> f64;
}

class Square : IShape {
    let Side: f64;

    func Area() -> f64 -> Side * Side;
}

func areaOf(shape: IShape) -> f64 {
    return shape.Area();
}
```

## Definition

```sc
interface <Name> {
    func <name>(<parameters>) -> <type>;
}
```

## Behavior

- Each member is emitted as an abstract virtual signature on the interface.
- An implementing type maps its method to the interface member.
- A call through the interface dispatches to the implementation.
- An interface can inherit from another interface, and inherited members are marked as implemented.
- `: System.IDisposable` works and maps `Dispose`.

## Alternatives

Structural typing without declared interfaces. This was not chosen because .NET interop requires named interfaces.

## Impact

- Compatibility: interfaces were available before.
- Compiler: `CollectInterfacesListener` and `ImplementInterfacesStage`.
- LSP: missing implementations are reported.
- Tests: `InterfaceTests` (seven cases).

## Open Questions

- Default methods in interfaces are planned in the roadmap, not yet implemented.
