# Default Type Arguments

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A type parameter can declare a default, written `V = string`. A type that omits the argument uses the default, and the default may refer to an earlier parameter.

## Motivation

Many generic types have one common argument. Without defaults, every use repeats it, and adding a parameter later breaks all callers.

## Example Usage

```sc
public class Cache<K, V = string> {
}

let cache = Cache<i32>::new();         // same as Cache<i32, string>
let numbers = Cache<i32, i64>::new();
```

## Definition

```sc
class <Name><T, U = <default>> { ... }
```

## Behavior

- Defaults may appear only at the end of the parameter list.
- A default may refer to an earlier type parameter, for example `Pair<T, U = T>`.
- An explicit or unambiguously inferred argument takes precedence.
- For generic calls, inference runs for each candidate first. Only unbound parameters are then filled with their defaults.
- An ambiguous or invalid inference is not hidden by a default.
- Constraints are checked on the completed argument list.
- Explicitly complete types are resolved as before.
- When several declarations are applicable only through defaults and equally good, the ambiguity is reported.
- The first stage covers classes, structs and interfaces. Functions, methods and mixins follow. Enums stay non-generic. Generic unions are not part of this.
- No additional CLR arity or wrapper types are created. Defaults are carried as Socordia metadata, and for mixins they are kept in the existing template representation. C# callers still pass all type arguments.

## Alternatives

Overloads for each arity. This duplicates types in metadata.

## Impact

- Compiler: default filling in type resolution and inference.
- LSP: defaults appear in signature help and hover as `V = string`.
- Tests: explicit and shortened types have the same CLR identity. Inference wins over defaults. A default that refers to an earlier parameter works across a library boundary. Missing required arguments, invalid default order and violated constraints are reported.

## Open Questions

- Should defaults on mixin type parameters be part of the first stage?
