# Nominal Type

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`nominal type` declares a separate CLR value type with a read-only `Value` field. It is not a type alias: values of the base type and of another nominal type with the same base are not implicitly assignable to each other.

## Motivation

Two IDs that are both `i64` can be swapped by mistake without any warning. A nominal type makes them different types at compile time.

## Example Usage

```sc
public nominal type CustomerId = i64;
public nominal type OrderId = i64;

let customer = CustomerId::new(42);
let raw = customer.Value;
```

## Definition

```sc
public nominal type <Name> = <base value type>;
```

## Behavior

- Construction and reading the value are explicit.
- Operators of the base type are not inherited automatically.
- A nominal type is different from a type tag. It names a different domain type and does not check a value condition.
- The CLR default value stays valid. A nominal type does not guarantee, for example, that an ID is not `0`.
- The first stage supports plain value types as the base. The .NET representation is aligned with immutable structs, which are the default in Socordia.

## Alternatives

Type aliases. An alias creates no new CLR type, so overloads cannot tell the two apart.

## Impact

- Compiler: a new value type per nominal type, with a read-only `Value` field.
- Interop: a C# caller sees two distinct types and selects different overloads.
- LSP: the diagnostic is shown at the argument where a mix-up happens.
- Tests: two IDs with the same base are distinct for a C# caller, and a mix-up is reported at the argument.

## Open Questions

- Should a nominal type over a reference type be supported? No. The base must be a number (integer or floating point),
  `decimal`, `Half` or `Guid`. Strings, classes and structs are rejected at the base type.
- Is an implicit conversion to the base type ever allowed? No. Reading the wrapped value is explicit through `Value`.
