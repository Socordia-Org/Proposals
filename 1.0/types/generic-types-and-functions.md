# Generic Types And Functions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Classes, structs, interfaces, functions and methods can declare type parameters. Type arguments are given explicitly or inferred, and `where` clauses restrict them. Generic interfaces can mark type parameters covariant (`out`) or contravariant (`in`).

## Motivation

Collections and reusable algorithms must work for any element type without duplicating code.

## Example Usage

```sc
class Box<T> {
    let Value: T;
}

func identity<T>(value: T) -> T {
    return value;
}

let text = Box::new("hello");
let number = identity(8);
let list = List<string>::new();

interface IProducer<out T> {
    func Produce() -> T;
}

interface IConsumer<in T> {
    func Consume(value: T) -> string;
}

func widen(producer: IProducer<string>) -> IProducer<obj> {
    return producer;
}

func narrow(consumer: IConsumer<obj>) -> IConsumer<string> {
    return consumer;
}
```

## Definition

```sc
class <Name><T, U> where T : <constraint> { <members> }
interface <Name><out T, in U> { ... }
func <name><T>(<parameters>) -> T where T : <constraint> { ... }
```

## Behavior

- Type arguments can be explicit (`identity<i32>(7)`) or inferred from the arguments (`identity(8)`).
- `List::new()` infers the type arguments from the declaration or the constructor arguments.
- Constraints are `class`, `struct`, `new()`, `unmanaged`, `notnull`, `default`, a base class, an interface or another type parameter.
- Invalid combinations of constraints are reported.
- Generic methods from .NET types such as `System.Array.Empty<T>` are specialized.
- `out` and `in` are allowed only on interface type parameters. Other declarations report `Variance modifier '<out|in>' is only allowed on interface type parameters`.
- A covariant type parameter may appear only in output positions such as return types and base interfaces. A contravariant type parameter may appear only in input positions such as method parameters.
- Nested generics account for the variance of the outer type. An invariant type argument, array, byref or compound use is invalid. The diagnostics are `Invalid variance: type parameter '<name>' is covariant and is used in an input position`, `Invalid variance: type parameter '<name>' is contravariant and is used in an output position` and `Invalid variance: type parameter '<name>' is used inside an invariant type`.
- `out` is emitted as CLR `GenericParameterAttributes.Covariant` and `in` as `Contravariant`, so the runtime carries the conversion.
- Assignments between the same generic definition follow the declared variance recursively. Variance applies only to reference type arguments; value types stay invariant. Imported covariant interfaces such as `IEnumerable<out T>` are included, so `List<string>` is assignable to `IEnumerable<obj>`.

## Alternatives

Generate a copy for each type argument. This does not scale and was not chosen.

Use-site variance attributes at each conversion. This repeats the intent at every use and does not map to CLR variance metadata.

## Impact

- Compatibility: generic .NET types were usable before.
- Compiler: `Utils.ResolveGenericType`, `Utils.CreateGenericParameters`, `ValidateGenericConstraintsStage`. Variance is parsed into the declarations and signatures, checked by `Utils.VarianceViolation` and applied in `ImplicitTypeCastTable`.
- LSP: type arguments appear in hover.
- Tests: `GenericTypeTests`, `GenericDeclarationTests`, `GenericConstraintTests`, `GenericInferenceTests`, `GenericFunctionTests`, `GenericBclMethodTests` and `GenericVarianceTests`; variance fixtures `generic-variance` and `variance-*`.

## Open Questions

- Generic unions are not yet supported.
- Generic enums are intentionally not supported.
- Generic delegates are not yet supported.
