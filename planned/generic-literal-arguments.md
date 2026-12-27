# Generic Literal Arguments

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

A type parameter can be a constant value as well as a type, written `const Low: T`. A type argument can then be a literal, so `Clamped<int, 0, 12>` and `Clamped<int, 0, 10>` are different types. This lets a range or a size be part of the type instead of a run-time field.

## Motivation

Socordia's `Clamped<T>` and `Bounded<T>` keep their limits as run-time fields, which are passed to the constructor and stored in every value.

- The limits are not part of the type. A `Clamped<int>` with the range 0 to 12 and one with 0 to 10 are the same type, so the compiler cannot tell them apart.
- Each value carries `Low` and `High`, which costs memory and repeats the same data for every value of the type.
- A function that needs a value in a fixed range, such as a board column from 0 to 7, can only state the range in its documentation.

C++ solves this with non-type template parameters (`template<typename T, T Low, T High>`). Socordia has no equivalent today, and the generic argument parser accepts only type names.

## Example Usage

```sc
@ValueGeneric
public struct Clamped<T, const Low: T, const High: T>
{
    let Value: T;

    constructor(value: T)
    {
        if (value < Low) { Value = Low; }
        else if (value > High) { Value = High; }
        else { Value = value; }
    }
}

let column: Clamped<int, 0, 7> = 12;     // stored as 7
let cell: Clamped<0, 12> = 3;            // derived form: T is inferred as int
let row: Clamped<int, 0, 12> = 15;       // stored as 12

let other: Clamped<int, 0, 10> = column; // error: Clamped<int, 0, 7> is not Clamped<int, 0, 10>
```

## Definition

```sc
<Name><<type-parameter>, ..., const <value-parameter>: <type>, ...>
<Name><<type-argument-or-literal>, ...>
<Name><<literal>, ...>                              // derived form, see Behavior
```

- A value parameter is declared with `const` and a type after `:`.
- A type that declares a value parameter carries the attribute `@ValueGeneric` on its declaration. The attribute has no arguments.
- A type argument position accepts either a type name or a literal.
- The argument of a value parameter must be a literal token. It is not an expression, so `2 * 6`, a name, a call or a member access is not accepted.

## Behavior

- A value parameter is a compile-time constant inside the declaration. It is not stored in instances and is replaced by its value wherever it is used.
- Two instantiations are the same type if the generic definition and all arguments are equal. `Clamped<int, 0, 7>` is one type wherever it is written.
- Literal arguments are allowed for the types `int`, `long`, `uint`, `ulong`, `bool`, `char` and `string` in this version.
- Only literals are accepted as value arguments. Any other argument is an error, including expressions such as `Clamped<int, 0, 2 * 6>`, names of constants, calls and member accesses.
- A literal that does not match the declared type of its value parameter is an error, for example `Clamped<int, "a", 7>`.
- A literal that is out of range for its type is an error, for example `Clamped<byte, 0, 300>`.
- The number of arguments follows the same rules as type parameters. Missing or extra arguments are reported.
- Derived form: when every argument is a literal, the type parameters that the value parameters depend on may be omitted. `Clamped<0, 12>` means `Clamped<int, 0, 12>`.
- The type of a derived literal is its default type: `int` for integer literals without a suffix, `bool` for `true` and `false`, `char` for character literals, and `string` for string literals. A suffix selects its type, as in `12l`, so `Clamped<0l, 12l>` is `Clamped<long, 0, 12>`.
- All literals in a derived argument list must produce the same type. `Clamped<0, 12l>` is an error, because `int` and `long` differ.
- A derived argument list is written only when the omitted type can be inferred. A derived form that gives a type parameter no literal source is an error.
- A value argument is not implicitly convertible to another instantiation with different values. An explicit conversion re-applies the constructor of the target.
- Literal arguments may be negative: `Clamped<int, -5, 5>`.
- A value parameter cannot be assigned to or taken by reference.
- A value parameter can be used in constructors, methods and in `if` and `match` conditions, as a constant.
- Constraints such as `where T : struct` apply to type parameters only.
- Value parameters are allowed only on type declarations: `struct`, `class` and `interface`. A function or method with a `const` parameter is an error.
- The `@ValueGeneric` attribute is required on every type that declares a `const` parameter. A type with a `const` parameter and no attribute is an error, and the attribute on a type without a `const` parameter is an error.
- The attribute is the marker that tools rely on. The LSP reads it to show the literal arguments in hover, completion and signature help, and to recognize the type as a value generic.

### Diagnostics

| Condition | Message |
| --- | --- |
| Literal does not match the parameter type | `Type argument '<literal>' does not match value parameter '<name>' of type '<type>'` |
| Literal is out of range for its type | `Value '<literal>' is out of range for type '<type>'` |
| Argument is not a literal | `Value parameter '<name>' accepts only a literal argument` |
| Value parameter has an unsupported type | `Type '<type>' cannot be used as a value parameter` |
| Type has a value parameter but no attribute | `Type '<name>' declares a value parameter and must be marked with @ValueGeneric` |
| Attribute on a type without value parameters | `@ValueGeneric requires a value parameter on '<name>'` |
| Value parameter is assigned to | `Value parameter '<name>' is a constant and cannot be assigned` |
| Instantiations with different values are assigned | `Cannot convert '<type-a>' to '<type-b>'` |

## Alternatives

**Run-time fields for the limits (today).** This needs no compiler change, but the limits are not part of the type and every value stores them.

**Separate types per range.** A type such as `Clamped0To12` has to be written by hand for each range and cannot be reused. This does not scale.

**Constant expressions as arguments (`Clamped<0, 2 * 6>`).** Rejected for this version. Accepting expressions would need a constant evaluation step in the compiler, and the value would then depend on how that step evaluates it. Only literals are accepted, so each argument is visible in the source as written.

**Enum or string based markers.** They do not express numeric ranges and do not support arithmetic on the values.

## Impact

- Compatibility: `Clamped<T>` and `Bounded<T>` in `Socordia.Base` are migrated to value parameters in the same change. This is a breaking change: their constructor takes `value` only, and the limits move into the type. Existing code that writes `Clamped<T>` with `low` and `high` arguments must be updated.
- Library: the `Socordia.Base` sources change to `@ValueGeneric` declarations with `const Low` and `const High`, and their tests and fixtures are updated.
- Compiler:
  - The parser for generic arguments must accept literals and `const` parameter declarations. The current type-name parser has no literal form.
  - The derived form needs type inference for omitted type parameters from literal arguments. This is new, because inference today works on call arguments.
  - `GenericTypeName` holds only type names, so a literal argument needs a new node type.
  - Type identity must compare instantiations by value, not by reference, so that `Clamped<int, 0, 7>` written twice is one type.
  - Constant parameters are substituted in the body of the generic type, so the compiler needs a way to emit a literal wherever a parameter is used.
  - Metadata must store literal arguments so that a library such as `Socordia.Base` can be loaded.
  - Validation of literal kinds and ranges belongs in the generic constraint validation stage.
- LSP: hover and signature help show the literal arguments, for example `Clamped<int, 0, 7>`. The LSP identifies the type through `@ValueGeneric`, so the marker must be emitted to metadata for library types such as `Socordia.Base`.
- SDK: a value parameter is emitted as a distinct CLR type for each instantiation, because the CLR has no value generics. The exact naming scheme is open (see below).
- Tests needed:
  - A value parameter is substituted in the body of the declaration.
  - Two identical instantiations are one type.
  - Instantiations with different values are not assignable to each other.
  - A literal of the wrong type is rejected.
  - A literal out of range for its type is rejected.
  - Negative literals are accepted.
  - A missing or extra argument is reported.
  - A library type with literal arguments loads across an assembly boundary.

## Open Questions

- Parser conflict: in a type context the `<` and `>` characters are already used for generic arguments and may conflict with comparison operators in some positions. This has not been checked against the parser yet.
- CLR mapping: the name of the emitted type for each instantiation, for example `Clamped_int_0_12`, needs a scheme that is stable across compilations and valid in metadata.
