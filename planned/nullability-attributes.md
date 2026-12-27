# Nullability Attributes

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

The attributes that describe whether a value may be `null` are added as attributes: `AllowNull`, `DisallowNull`,
`MaybeNull`, `NotNull`, `MaybeNullWhen`, `NotNullWhen`, `NotNullIfNotNull`, `MemberNotNull` and `MemberNotNullWhen`. Each is
emitted as the C# attribute of the same name, so C# consumers of a Socordia library see the same nullability contract.

## Motivation

Socordia has a nullable spelling `T?` and the value `none`, but a library's contract about null is not visible to
consumers. A C# caller of a Socordia method cannot tell whether the result can be `null`.

- A method that returns `null` for a missing key has no way to say so to C# callers.
- A method that sets a field only when it returns `true` has no way to say that the field is then not `null`.
- A parameter that is copied into a result can be `null` only when the input is, and that rule is lost.

## Example Usage

```sc
public class Cache
{
    @MaybeNull
    public func find(key: string) -> Item { ... }

    @MaybeNullWhen(false)
    public func try_get(key: string, @NotNull item: Item) -> bool { ... }
}

func copy_name(@NotNullIfNotNull("value") value: string) -> string { ... }
```

## Definition

```sc
@AllowNull                          // parameter, field, property: null is accepted on write
@DisallowNull                       // parameter, field, property: null is rejected on write
@MaybeNull                          // return value, parameter, field, property: may be null on read
@NotNull                            // return value, parameter, field, property: never null on read
@MaybeNullWhen(<bool>)              // parameter: may be null when the method returns <bool>
@NotNullWhen(<bool>)                // parameter: not null when the method returns <bool>
@NotNullIfNotNull("<parameter>")    // return value, parameter: not null if the named parameter is not null
@MemberNotNull("<member>", ...)     // method: the named members are not null when it returns
@MemberNotNullWhen(<bool>, "<member>", ...)
```

## Behavior

- The attributes describe a contract for consumers. Socordia checks them in the same way as the existing `T?` and `none`
  rules: the declaration is valid when its attribute matches the type.
- `NotNull` on a type that is already not nullable is accepted and has no effect.
- `NotNullIfNotNull` names a parameter of the same signature. A name that is not a parameter is an error.
- `MemberNotNull` and `MemberNotNullWhen` name fields or properties of the declaring type. A name that is not a member of that
  type is an error.
- `MaybeNullWhen` and `NotNullWhen` are valid only on a method that returns `bool`. Any other return type is an error.
- Each attribute is emitted with the same name as the C# attribute, so the emitted metadata is readable by C#.
- These attributes do not change how the compiler lowers a value or how a value is stored. They describe the contract only.
- Flow analysis that uses them to report a possible null at a use is not part of this proposal; see Open Questions.

## Alternatives

- **Only `T?`.** A nullable type describes the value, but not the contract of a method that sets or checks it, and C# consumers
  do not see it.
- **Only documentation.** It is not visible to the compiler or to a C# caller.
- **A separate nullability model.** A second model beside `T?` would duplicate it. The attributes describe the existing
  spelling.

## Impact

- Compatibility: nine new attribute names. Existing code without them is unchanged.
- Compiler: checks each attribute against the declaration's type and emits the matching attribute.
- LSP: the contract is shown in hover; a `NotNullIfNotNull` or `MemberNotNull` name that is wrong is reported in the editor.
- SDK: no change.
- Tests: each attribute is emitted with its name; a wrong target is an error; a wrong parameter or member name is an error;
  `MaybeNullWhen` on a method that does not return `bool` is an error.

## Open Questions

- Should the compiler report a use of a `MaybeNull` value without a check? That is flow analysis and needs its own design.
- `DoesNotReturn` and `DoesNotReturnIf` also belong to flow analysis. They are not part of this proposal.
- How do these attributes relate to `Option<T>` and `Result<T>`? A method that returns `Option<T>` is not `MaybeNull`.
- `DisallowNull` on a parameter with a default value: is the default checked against it?
