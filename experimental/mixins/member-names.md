# MemberNames Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

A BaseLib mixin that exposes the names of the fields and properties of a type as generated strings, without runtime
reflection.

## Motivation

An export module can reuse the same member names for headers and diagnostics without duplicating string literals.
Selecting members by name lets a stale selection be diagnosed at compile time.

## Example Usage

```sc
class Product includes MemberNames {
    let Name: string;
    let Price: decimal;
}

let header = Product.MemberNames::Price;   // "Price"
let headers = Product.MemberNames::All;    // ["Name", "Price"]
```

A selection lists only some members:

```sc
class Product includes MemberNames(Price, Name) { ... }
// Product.MemberNames::All is ["Price", "Name"]
```

## Definition

```sc
class <type> includes MemberNames { ... }
class <type> includes MemberNames(<member>, ...) { ... }
struct <type> includes MemberNames { ... }

// Generated
<type>.MemberNames::<member>   // string
<type>.MemberNames::All        // string[]
```

## Behavior

- Without arguments every public instance field and property is listed, inherited ones first. Arguments select members
  and set the order of `All`.
- The value of each property is the declared name, preserving case. The properties are static and have only a getter.
- Unknown members, duplicate selections, a listed member named `All` and an existing member or nested type named
  `MemberNames` are compile-time errors.
- No field value is read. The strings are no stable serialization keys: renaming a member changes the name and the value.

## Alternatives

- Use `#nameof` at each use site when only an individual name is needed.
- Write constants by hand when external names must stay stable across renames.
- `static let` fields for the names. Rejected: they can be assigned again.

## Impact

- BaseLib: the opt-in mixin `MemberNames`.
- Compiler: a `...name` mixin parameter takes all positional arguments; the script function `declares`; a nested class in
  a `struct` keeps its properties and methods.
- LSP: completion of the selection and of the generated names.
- SDK: none.
- Tests: `MemberNamesMixinTests` in the compiler, `MemberNamesTests` in the LSP.

## Open Questions

- Should renaming a member also rename it in a selection?

## Resolved Questions

- All member names are listed by default, and mixin arguments filter them.
- Properties are listed as well as fields, and `All` provides the names as a list.
