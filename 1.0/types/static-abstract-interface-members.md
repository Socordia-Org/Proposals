# Static Abstract Interface Members

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

An interface can declare `static abstract` members, and a generic function can call them through its type parameter, as `T::Zero()`. This matches the .NET static abstract interface members.

## Motivation

Generic math and factory patterns need a way to create or combine values of a type known only by its constraint. Instance members cannot express this, because there is no instance yet.

## Example Usage

```sc
public interface IZero<T> {
    static abstract func Zero() -> T;
}

func zero_of<T>() -> T where T : IZero<T> {
    return T::Zero();
}
```

## Definition

```sc
static abstract func <name>(<parameters>) -> <type>;
```

## Behavior

- Implementing types name the interface after `:`, as usual.
- The static method must match the fully resolved signature, including through generic substitution and inherited interfaces. A same-named instance method is not enough.
- Static interface members are emitted as `public static virtual abstract` with `HideBySig` and without `NewSlot`; implementing static methods are `public static`. The implementation is bound through `MethodImpl`.
- Only `abstract` static interface members are allowed, and they cannot have a body. A static abstract member outside an interface is an error.
- A call such as `T::Zero()` is bound to the generic constraint and forwarded to the concrete type. Positional and named arguments, generic static members, and calls through inherited constraints are supported. It is not dispatched through an instance, reflection, or an interface type without a concrete receiver.
- The feature requires language version 3 and target framework `net7.0`.
- Static abstract methods come first. Operators and properties for .NET generic math follow. Default implementations are a separate step.
- Missing members, signature mismatches, and calls without a matching constraint are reported with specific diagnostics.
- C# and Socordia declare and consume the same contract in either direction.

## Alternatives

Reflection at runtime. This is slow and loses the compile-time check.

## Impact

- Compiler: constraint-bound static dispatch on type parameters.
- Interop: C# and Socordia declare and consume the same contract.
- LSP: the constraint's static members are offered after `T::`.
- Tests: a contract shared between C# and Socordia, missing members, signature mismatches, and a call without a matching constraint.

## Open Questions

- Should static default implementations come before or after generic math operators?
