# Classes, Structs And Unions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Classes and structs with fields, constructors and methods are compiled to .NET types. A struct is a value type. Unions group existing types into one type.

## Motivation

These are the basic building blocks of the language. Without them, a program cannot model data or behavior.

## Example Usage

```sc
class Pipe {
    let Name: string;
}

struct Point {
    let X: i32;
    let Y: i32;
}

union Shape(Circle, Square);
```

## Definition

```sc
class <Name> { <members> }
struct <Name> { <members> }
union <Name>(<type1>, <type2>, ...);
```

## Behavior

- Fields, constructors and methods work as in .NET.
- A struct is emitted as a value type, and a copy does not share its fields.
- A struct without a declared constructor gets a parameterless one.
- A union of existing types is emitted as a `sealed` struct with the union attribute and one constructor per case.
- Memory unions with overlapping fields are a separate form (see the memory unions proposal).

## Alternatives

Generate subtypes for unions, as in the earlier form `type Shape = | Circle(...) | Square(...)`. This was removed in favor of unions over existing types.

## Impact

- Compatibility: the old union syntax with inline cases was removed.
- Compiler: `CollectClassesListener`, `CollectStructsListener` and `CollectUnionsListener`.
- LSP: the union syntax is part of the grammar.
- Tests: `StructValueTypeTests`, `FieldAccessTests` and `UnionTests`.

## Open Questions

- Switching over union cases is not yet supported.
- Equality and pattern matching for unions are not yet supported.
