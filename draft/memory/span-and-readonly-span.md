# Span And ReadOnlySpan

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Use the .NET types `System.Span<T>` and `System.ReadOnlySpan<T>` directly, with compile-time lifetime checks for byref-like values. The first stage covers locals, synchronous parameters and safe returns.

## Motivation

Spans give a view over array memory without copying, which matters for parsing and binary data. Without compiler checks, a view can outlive the memory it points to.

## Example Usage

```sc
import System;

func set_first(values: Span<i32>, value: i32) {
    values[0] = value;
}

func tail(values: ReadOnlySpan<i32>) -> ReadOnlySpan<i32> {
    return values.Slice(1);
}
```

## Definition

```sc
Span<T>
ReadOnlySpan<T>
```

## Behavior

- The rules apply to all imported byref-like types, recognized by the `IsByRefLikeAttribute` metadata, not by the name.
- `Span<T>` supports reading and writing by index. `ReadOnlySpan<T>` supports reading only.
- Construction from an array, `Length`, `Slice`, and index access work.
- An implicit conversion from `Span<T>` to `ReadOnlySpan<T>` is supported, and not the reverse, and copies no elements.
- A span created from an array can be returned. A view of a by-value or local struct cannot.
- The lifetime of the input span is not extended by a return such as `tail`.
- When several possible origins meet, the shortest allowed lifetime applies.
- Without enough ref-safety metadata for an imported return, an escape is not allowed.

Errors:

| Error | When it is reported |
| --- | --- |
| Byref-like type in an invalid location | A static or global field, an instance field of a class or a normal struct, an array element, or an auto property backing field. |
| Byref-like value cannot be boxed | An assignment, cast or call that would need boxing to `obj` or an interface reference. |
| Type parameter does not allow a byref-like type | For example `List<Span<i32>>`. |
| View outlives its source | A return, assignment to a longer-lived location, or another escape that the origin does not allow. |
| Byref-like value cannot be stored in a closure | A lambda or local function captures the value. |
| Byref-like value used across a suspension point | After `await` or `yield`, once those exist. Synchronous use before them stays allowed. |
| Index access is read-only | Assignment to an index of `ReadOnlySpan<T>`, or passing that element to a writing `out` parameter. |

## Alternatives

Own span types in the language. These would duplicate the .NET types and their interop.

Allow views everywhere and check at runtime. Errors would only appear when the program runs.

## Impact

- Compatibility: `Span<T>` is not usable in a meaningful way today.
- Compiler: a lifetime analysis over locals, parameters and returns, before IR generation.
- LSP: the same diagnostics, with stable IDs.
- Tests: fixtures for writing into the original array, a slice without a copy, C# interop in both directions, and negative cases with their location.

## Open Questions

- Should `ref struct` declarations of the language itself follow in a later stage?
- Which ref-safety metadata from imported assemblies is required for a return to be accepted?
