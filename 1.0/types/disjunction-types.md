# Disjunction Types

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-23

## Summary

A disjunction type combines existing types inline with `|`, for example `string | i32`. The compiler turns it into an anonymous union, so a function or variable can hold one of several types without a named `union` declaration.

## Motivation

A function that returns either a value or an error result needs a named `union` declaration even when the combination is only used once:

```sc
union ParseResult(i32, string);

func parse(input: string) -> ParseResult {
    // ...
}
```

The name adds boilerplate and has to be chosen for a combination that is already described by its members. Writing the combination directly makes the result type self-contained.

## Example Usage

```sc
using Number as i32;

func make() -> string | i32 {
    return 7;
}

func makeAliased() -> string | Number {
    return 7;
}

func holdInVariable() -> string | i32 {
    let x: string | i32 = 7;
    return x;
}

func accept(value: string | i32) -> string | i32 {
    return value;
}

func first(...values: string | i32) -> string | i32 {
    return values[0];
}

func identity<T>(value: T) -> T {
    return value;
}

func nested() -> (string | i32) | bool {
    return 7;
}
```

## Definition

```ebnf
<disjunction_type> ::= <disjunction_member> ("|" <disjunction_member>)*
<disjunction_member> ::= <type> | "(" <disjunction_type> ")"
```

A disjunction type is accepted as a function's return type, as the type in a variable or parameter declaration including `params`, and as a generic type argument. Parentheses group a disjunction as a member of another disjunction; a single parenthesized non-disjunction type `(T)` is just `T`, while a parenthesized list is a tuple. The generated metadata shape mirrors a declared type union:

```csharp
[CompilerGenerated] [Union] public sealed struct Union$<sorted member names separated by "|">
{
    public Union$<...>(<member> value);
    public object get_Value();
    public override string ToString();
    public override int GetHashCode();
}
```

## Behavior

- The parser recognizes `|` as a disjunction in type positions: variable and parameter declarations, function return types and generic type arguments. In expressions `a | b` remains a bitwise OR.
- Parentheses preserve nesting instead of flattening: `(string | i32) | bool` is an outer disjunction whose first member is the inner disjunction `string | i32`. Postfix type syntax applies to the grouped type, so `(string | i32)[]` is an array of the disjunction.
- Members are resolved with the normal type-name rules, including aliases. An unresolvable member reports `Type '<member>' not found` on the disjunction.
- Member names are sorted and made distinct, so `i32 | string`, `string | i32` and `i32 | i32 | string` are the same type. A nested disjunction member uses the resolved name of its generated inner union, so its nesting is part of the outer type's identity.
- The type is created once per module in the `Socordia.Anonymous` namespace, named `Union$` followed by the sorted member type names joined by `|`, and reused for later uses with the same members.
- The generated type is a public sealed sequential struct extending `ValueType`, marked with `CompilerGeneratedAttribute` and `UnionAttribute`. It has a private `object` backing field, a public `get_Value` getter returning `object`, and one public constructor per member. Value types are boxed when stored.
- A value of a member type is wrapped with the matching constructor when returned from a function, assigned to a variable, or passed to a parameter (including each `params` element) or generic argument of the disjunction type. Member aliases resolve to their target type first; a value of any other type is a type mismatch.
- A nested disjunction accepts member values recursively. Overload selection treats a value as assignable when the disjunction accepts it through the target's direct or nested members, and the value is then wrapped into the inner union first and that inner union into the outer union.
- The generated type emits `ToString` and `GetHashCode`, passing both calls to the held value, like a declared type union in `classes-structs-and-unions.md`.

## Alternatives

- Named `union` declarations: already supported, but require a name and a declaration for every combination.
- A generic `Either<T1, T2>` type: cannot express more than two members without nesting and is a library type rather than a language union.
- Leaving inline combinations out: callers keep declaring names for one-off result types.

## Impact

- Compatibility: new syntax in parameter types (including `params`), generic type arguments, nested parenthesized disjunctions and postfix types on a grouped disjunction. `|` in expressions is unchanged, and existing sources are unaffected.
- Compiler: `DisjunctionTypeName` and `TypeNameParser.ParseUnion` parse the syntax, including parameter, `params` and generic-argument positions; `DisjunctionTypes.GetOrCreate` creates and caches the anonymous union; `DisjunctionTypes.Accepts` and `Wrap` handle nested acceptance and wrapping; `ImplicitTypeCastTable.CanAssignTo` accepts union targets recursively; `Utils.ConvertTo` wraps values through the matching constructor. `DisjunctionTypes.NameOf` and `IsUnion` delegate the naming and recognition rules to the shared `DisjunctionTypeNames`, and `TypeNameBinder` resolves disjunction type names through `DisjunctionTypes.GetOrCreate`.
- LSP: the parser produces nested `DisjunctionTypeName` nodes in parameter, generic argument and grouped positions. The shared semantic model reports a disjunction as `TypeSymbolKind.Disjunction` with its member types in written order, including nested disjunction member symbols, and keeps grouping parentheses in displays. `TypeBridge` maps written and nested disjunctions to the generated `Union$...` types and back, matching members by their resolved type names.
- Tests: parser tests in `TestProject1/AST/Types/DisjunctionTypeTests.cs`; compiler and runtime tests in `CompilerCompatibility.Tests/DisjunctionTypeTests.cs` with `Fixtures/Statements/disjunction.scs`; semantic model and bridge tests in `CompilerCompatibility.Tests/SemanticModelTests.cs`, `CompilerCompatibility.Tests/TypeBridgeTests.cs` and `LSP.Tests/SemanticModelTests.cs`.

## Open Questions

- Pattern matching, switching and typed casts over the members.
