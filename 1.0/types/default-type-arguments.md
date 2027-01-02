# Default Type Arguments

Status: Implemented\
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
func <name><T, U = <default>>(...) -> <type> { ... }
mixin <Name><T, U = <default>> for <kind> { ... }
```

## Behavior

- Defaults can be declared on type parameters of classes, structs, interfaces, functions, methods and mixins. Enums stay non-generic, and generic unions do not take defaults.
- Only trailing parameters may be left out, and each left-out parameter needs a default. A default written on a non-trailing parameter is accepted, but that parameter can never be omitted because a later parameter without a default follows it.
- Leaving out a parameter without a default is reported and names it: `'<name>' has no default`.
- A default may refer to an earlier type parameter, for example `Pair<T, U = T>`. It takes the earlier parameter's resolved argument. Otherwise the default is a type name, looked up in the declaring type's namespace and the visible namespaces.
- An explicit or unambiguously inferred argument takes precedence. A type reference with all arguments behaves as before.
- For generic calls, a complete type argument list is used as written. A shorter list seeds inference, which binds the remaining parameters from the arguments. Only parameters inference leaves unbound take their defaults, in declaration order.
- An ambiguous or invalid inference is not hidden by a default. Constructing a generic type without type arguments, such as `Cache::new()`, reports `cannot be inferred here; write them explicitly`.
- Constraints are checked on the completed argument list.
- When the written arguments fit more than one declaration through defaults, the ambiguity is reported: `Generic type '<name>' matches more than one definition; write all type arguments`.
- For mixins, defaults are kept in the mixin template. An include that leaves out a parameter without a default reports `'<name>' has no default` at the include line.
- No additional CLR arity or wrapper types are created. Defaults are stored as `TypeParameterDefaultAttribute(parameter, type)` on classes, structs, interfaces and methods, and in the existing mixin template representation for mixins. C# callers still pass all type arguments.

## Alternatives

Overloads for each arity. This duplicates types in metadata.

## Impact

- Compiler: default filling in type resolution, inference, generic calls and mixin expansion.
- LSP: defaults appear in signature help and hover as `V = string`.
- Tests: `TypeParameterDefaultTests` covers attribute emission, explicit and shortened types with the same CLR identity, defaults that refer to an earlier parameter, defaults across a library boundary, functions and methods, inference and partial explicit arguments, decimals, imported defaults and the missing-default and inference errors. `MixinTypeParameterDefaultTests` covers mixin defaults and the error position at the include.
- Documentation: `learn/src/the-basics/data-1/generics.md` has a "Default type arguments" section.

## Open Questions

- None.
