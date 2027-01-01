# Attribute Argument Access

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin read each argument of an attribute on its target separately, and quote a text argument so it can be pasted into generated code as a string. Today a mixin sees all arguments as one comma-separated text, so it cannot tell where one argument ends.

## Motivation

`mixin Mapper` needs to read `@Map("Address.City", "City")` as two values: the source path and the target path. The mixin cannot split the text reliably, because a path or a value can contain a comma.

- `$arguments` is one text, `"Address.City,City"`. Splitting on `,` breaks as soon as an argument contains a comma.
- A string argument reaches the mixin without quotes. The mixin cannot paste it as a string literal without adding quotes itself, and a value containing a quote or a backslash breaks the generated code.
- A mixin that needs the number of arguments has to count commas.

## Example Usage

```sc
public mixin Renamed for class
{
    implement SELF
    {
        static func Describe() -> string
        {
            return "$arg0 -> $arg1 in $argCount arguments";
        }
    }
}

@Renamed("Name", "FullName")
public class Person { }
```

A string argument is passed through `|quote` when it must be pasted as a literal:

```sc
return $arg0|quote;   // "Address.City" with the quotes
```

## Definition

```sc
// Inside an attribute-driven mixin body
$argN          // the text of argument N (zero-based), as written, without added quotes
$argN|quote    // the text as a string literal, with quotes and escapes
$argCount         // the number of arguments of the attribute
```

## Behavior

- `$argN` yields argument `N` as source text, zero-based. Its value is the text of the argument without added quotes, so `"City"` yields `City` and `7` yields `7`.
- `$argN|quote` yields the argument as a string literal: the value is wrapped in double quotes and `\` and `"` are escaped. It is the only way to paste a value safely into generated string code.
- `$argCount` yields the number of arguments. It is `0` for an attribute without arguments.
- An `$argN` whose index is outside `0..$argCount-1` is a compile error at the attribute: `Attribute argument 'argN' is out of range`.
- `$arguments` keeps its current behavior, a single comma-separated text, so existing mixins are unchanged.
- Arguments that are not literals are passed as their source text, as `$arguments` does today.

## Alternatives

- **Split `$arguments` on commas.** Rejected: it breaks on any argument that contains a comma.
- **Pass arguments as a typed list.** Rejected for now: a mixin would need a list type in templates, which the template language does not have.
- **Quote every string argument automatically.** Rejected: a mixin that wants the bare text, such as a member name, would lose it.

## Impact

- Compatibility: no existing template changes. `$arguments` keeps its meaning.
- Effects on the compiler: `MixinLogic` sets `argCount` and one `argN` variable per argument, next to `arguments`. `quote` is added to the transform list in `MixinLogic` and to `TransformNames` in the fragmenter. No new fragment kind is needed.
- Effects on the LSP: none beyond the existing placeholder handling.
- Effects on the SDK: none.
- Tests: `Logic_Attributes_ReadEachArgumentOnItsOwn` reads two arguments of one attribute, one of them containing a comma, and `$argCount`. It fails without the change. `Logic_Attributes_QuoteEscapesTheArgument` checks that `$arg0|quote` escapes a quote and a backslash. `Logic_Attributes_ArgumentCountIsZeroWithoutArguments` checks `$argCount` for an attribute without arguments.
- `Logic_Attributes_ArgumentOutOfRangeIsAnError` checks that an out-of-range `$argN` is reported as an error. It fails without the change.

## Decisions

- Argument access uses `$argN` and `$argCount` placeholders, not `$arg(n)`. The template parser reads placeholders by identifier and has no call syntax, so `$arg0` fits it without a parser change.
- Implemented in commits `5718dea7` (arguments and `quote`) and the quote test on `main`.
- A string argument yields its unquoted text by default. `|quote` yields the quoted, escaped literal.
- An out-of-range `$argN` is a compile error at the attribute. The fragmenter reads `$argN` as an argument placeholder, and the expander reports a missing value. A default value is not supported.
- `quote` is a transform, the reverse of `raw`, in the same list as the other transforms.

## Open Questions

- None.
