# Generic Types And Functions

Status: Accepted
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

Classes, structs, interfaces, functions and methods can declare type parameters. Type arguments are given explicitly or inferred, and `where` clauses restrict them.

## Motivation

Collections and reusable algorithms must work for any element type without duplicating code.

## Example Usage

```
class Box<T> {
    let Value: T;
}

func identity<T>(value: T) -> T {
    return value;
}

let text = Box::new("hello");
let number = identity(8);
let list = List<string>::new();
```

## Definition

```
class <Name><T, U> where T : <constraint> { <members> }
interface <Name><T> { ... }
func <name><T>(<parameters>) -> T where T : <constraint> { ... }
```

## Behavior

- Type arguments can be explicit (`identity<i32>(7)`) or inferred from the arguments (`identity(8)`).
- `List::new()` infers the type arguments from the declaration or the constructor arguments.
- Constraints are `class`, `struct`, `new()`, `unmanaged`, `notnull`, `default`, a base class, an interface or another type parameter.
- Invalid combinations of constraints are reported.
- Generic methods from .NET types such as `System.Array.Empty<T>` are specialized.

## Alternatives

Generate a copy for each type argument. This does not scale and was not chosen.

## Impact

- Compatibility: generic .NET types were usable before.
- Compiler: `Utils.ResolveGenericType`, `Utils.CreateGenericParameters`, `ValidateGenericConstraintsStage`.
- LSP: type arguments appear in hover.
- Tests: `GenericTypeTests`, `GenericDeclarationTests`, `GenericConstraintTests`, `GenericInferenceTests`, `GenericFunctionTests` and `GenericBclMethodTests`.

## Open Questions

- Generic unions are not yet supported.
- Generic enums are intentionally not supported.
- Variance (`in` and `out`) is planned in the roadmap.
