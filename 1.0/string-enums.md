# String Enums

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow an enum to use `string` as its base type, so each member has a text value such as `"red"`. The CLR has no enum with string values, so the compiler emits a sealed class that behaves like an enum: its members are fixed instances, and two members with the same text are equal.

## Motivation

Many values are written as text in files, APIs or configuration. Today such a set of values is either a plain `string` with no check, or an integer enum that needs a mapping to and from text. A string enum keeps the fixed set of members and the text in one declaration.

```sc
enum Color : string
{
    Red = "red",
    Green = "green"
}
```

## Example Usage

```sc
enum Color : string
{
    Red = "red",
    Green = "green"
}

func describe(color: Color) -> string
{
    return color.Value;
}

func isRed(color: Color) -> bool
{
    return color == Color::Red;
}

func main() -> none
{
    let parsed = Color::Green;
    let text = describe(parsed);     // "green"
    let same = isRed(Color::Red);    // true
}
```

## Definition

```sc
// Base type of an enum: an integer type (existing) or the string type (new).
enum <Name> : string
{
    <Member> = "<text>",
    ...
}
```

Generated shape (compiler output, not written by the user):

```csharp
sealed class <Name>
{
    private readonly string value__;      // the text of the member
    public static readonly <Name> <Member>;  // one instance per member, set in the static constructor
    public string Value { get; }          // the text
}
```

## Behavior

- The base type `string` is the only non-integer base type. Other base types keep the existing rule: an integer or char type, otherwise an error.
- Every member needs a text value. A member without a value is an error, because the text cannot be counted like an ordinal. The diagnostic is `String enum member '<Name>' needs a text value`.
- Member texts must be unique. A duplicate text is an error: `String enum value '<text>' is used by more than one member`.
- Member access `Color::Red` reads the static instance. Its `Value` is the written text.
- Equality uses the text: `Color::Red == Color::Red` and two values with the same text are equal. `!=` is the negation.
- Two instances with the same text are the same member, so `==` never compares object identity.
- A string enum is a reference type at run time, so a value can be `none`-free only when the compiler guarantees an instance. Reading a default value gives the first member; see Open Questions.
- A string enum cannot be a base of inheritance and cannot implement interfaces, as an integer enum cannot.
- Mixins: a string enum cannot include mixins. The diagnostic is `String enum '<Name>' cannot include mixins.`. `EnumMembers` from Socordia.Base reads the integer value, and applying it to a string enum is reported by the mixin check as well.
- Equality: `==` and `!=` compare the text of the members. The operator is generated in the class, not taken from the `Equality` mixin, because the mixin failed on a class with static members (see Open Questions).
- Not part of this proposal: pattern matching over string enums, switch, serialization and parsing from text. These are in the Open Questions.

## Alternatives

- **Integer enum with a text attribute:** keeps the CLR enum, but the text lives in an annotation and is not checked at compile time for uniqueness.
- **Plain `string` constants in a class:** no closed set of values, and no type that the compiler can check in a parameter.
- **Union of string literals:** a different type form, not an enum, and not yet part of the language.

## Impact

- Compatibility: integer enums are unchanged. The base type `string` is new and was an error before.
- Parser: `EnumDeclarationParser` already reads any type after `:`. The member value is read as a string literal when the base type is `string`.
- Compiler (`SocordiaC`):
  - `CollectEnumListener` creates a sealed class instead of a CLR enum when the base type is `string`, with the `value__` field and the static member fields.
  - The static constructor sets the instances.
  - `Utils` (enum member access and type of a member) must treat the generated class as a value of the enum type.
  - `==` and `!=` on the generated type compare the text.
- Mixins (`MixinExpander`, `MixinLogic`): the enum is known as `EnumDeclaration`, so the kind check of `EnumMembers` must reject a string enum with an error, not crash.
- Semantics and LSP (`Socordia.Semantics`): member symbols and hover need the new base type.
- SDK and build tasks: none.
- Tests needed:
  - Parser: `enum X : string` with string member values.
  - Compiler: unique texts, a missing text, a duplicate text, a non-string literal.
  - Runtime: member access, `Value`, `==` and `!=` with equal texts, a member of another enum is not equal.
  - Mixin: applying `EnumMembers` to a string enum is reported.
  - Regression: all existing enum tests.

## Open Questions

- Default value: a `let c: Color;` without a value would be `none` for a reference type. Should the compiler reject it, or use the first member?
- Pattern matching and `switch` over string enums (the proposal does not include them).
- Serialization and `Parse` from text: `EnumMembers.Parse` works on integer enums. A text-based parse for string enums needs its own design.
- Should the generated class be `sealed` only, or also `readonly` as a struct?
- Why does `includes Equality` fail on a class with static members (`field.IsInstance == (obj != null)`)? The generated class therefore carries its own `==` operator for now.
- A mixin on a string enum is refused by the string enum check. The mixin expander also reports it, so the diagnostic appears twice.
