# Generic Unions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow type unions to declare type parameters, such as `union Either<T>(T, string);`, so one declaration can hold values of its type arguments or fixed case types. Enums and memory unions remain non-generic.

## Motivation

Option, Result and similar discriminated values need reusable payloads. Without generic unions each payload type would need a separate declaration or a manually written wrapper.

## Example Usage

```sc
union Either<T>(T, string);

func fromNumber() -> Either<i32> {
    return 7;
}

func fromText() -> Either<i32> {
    return "text";
}
```

## Definition

```sc
union <Name><<TypeParameter>, ...>(<CaseType>, ...);
union <Name><<TypeParameter>, ...>(<CaseType>, ...) where <Constraint>;
```

The brace form `union <Name> { ... }` remains a non-generic memory union.

## Behavior

- A generic type union declares a sealed generic value type with one public constructor per listed case type, taking one value of that case type.
- Type parameters and `where` constraints follow the existing generic type rules. Type arguments are named at uses such as `Either<i32>` and substituted into the case types.
- A union needs at least one case type.
- The value is stored in a private `object` field. Value-typed cases and type parameters are boxed; reference-typed cases are stored directly.
- `Value` returns the stored object. `ToString()` and `GetHashCode()` delegate to the stored value.
- In target-typed contexts, a value matching a case type can be converted to the union, as for non-generic type unions. For example, `return 7;` and `let x: Either<i32> = 9;` construct `Either<i32>`.
- The emitted metadata is a generic CLR value type with `[Union]` and `[CompilerGenerated]` attributes.
- Case types are listed directly; there are no declaration-level case names.

## Alternatives

Non-generic unions with `object` payloads lose type safety; separate declarations duplicate code. Generic enums would add unused possibilities because enums have no payloads.

## Impact

- Compiler: generic type-parameter binding, case-type substitution, target-typed conversion and metadata emission.
- LSP: generic type-argument completion and diagnostics for unresolved case types and invalid constraints.
- Tests: `Fixtures/Statements/generic-union.scs` and `GenericUnionTests` cover parameter and fixed cases, target-typed returns, variable initializers and parameters.
- Memory unions and enums are unchanged and remain non-generic.

## Open Questions

- None.
