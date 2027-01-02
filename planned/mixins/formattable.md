# Formattable Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin that adapts a type's formatting hook to .NET's `IFormattable` interface.

## Motivation

A money value should render differently under German and English cultures without each type repeating the interface implementation.

## Example Usage

```sc
class Money includes Formattable {
    // Supply a Format hook for formats such as "C".
}
```

### Additional Example

The same amount can be formatted using different culture providers through the generated IFormattable member.

```sc
let german = amount.ToString("C", germanCulture);
let american = amount.ToString("C", americanCulture);
```

## Definition

```sc
class <type> includes Formattable { ... }
// Hook: Format(format: string?, provider: IFormatProvider?) -> string
// Generated interface member: IFormattable.ToString(format, provider)
```

## Behavior

- Forward the format string and provider unchanged, including null values.
- The hook defines the default format and culture behavior and can reject unsupported formats with `FormatException`.
- Do not generate a parameterless `ToString()` override; the existing `ToString` mixin can still provide it.

## Alternatives

Implement `IFormattable` directly. This gives full control but repeats the adapter for each type.

## Impact

- BaseLib: new opt-in mixin for classes and structs. No new syntax or SDK setting is proposed.
- Compiler and LSP: check interface implementation and composition with the existing `ToString` mixin.
- Tests: call through `IFormattable` and verify format and culture forwarding, including null inputs.

## Open Questions

- Should the formatting hook be configurable by name?
