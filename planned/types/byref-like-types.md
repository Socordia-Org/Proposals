# Byref-Like Types

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-02

## Summary

Add compiler support for types that live only on the stack or in an ordinary reference parameter and contain managed
references or byrefs. Byref-like types restrict storage, boxing, generics and escape paths so that their lifetime cannot
outlive the memory or managed reference they contain.

## Motivation

The CLR has byref-like types such as `Span<T>`, but Socordia currently lacks a general model for the restrictions those
types impose. A compiler cannot safely support them from metadata alone: each type must be recognized, valid locations
must be enforced, and lifetime and ref-safety metadata must affect overload resolution and code generation.

This proposal complements [Span And ReadOnlySpan](../../draft/memory/span-and-readonly-span.md), which specifies the first
standard-library use case. It defines the general compiler contract that Span and future byref-like types share.

## Example Usage

```sc
public ref struct Cursor
{
    public ref value: i32;
}

func advance(cursor: Cursor) -> i32
{
    return cursor.value;
}
```

Imported types marked with `IsByRefLikeAttribute` are recognized automatically. Source declarations use `ref struct`
only when the language adds that declaration form.

## Definition

```text
<byref-like-declaration> ::= "ref" "struct" <name> [<type-parameters>] "{" <members> "}"
<byref-like-type>        ::= <declared-ref-struct> | <imported-type-marked-byref-like>
<safe-context>           ::= <local> | <sync-parameter> | <temporary> | <return-provided-with-ref-safety>
```

The source syntax above is a proposal only; the current implementation should recognize imported byref-like types before
adding a source declaration syntax.

## Behavior

- A byref-like type may contain managed references or byrefs and must not require heap storage.
- Imported types marked with `IsByRefLikeAttribute` are byref-like regardless of their CLR name.
- A byref-like value may be a local, parameter or temporary in a synchronous scope.
- A byref-like type is rejected in static fields, instance fields of heap types, instance fields of ordinary structs,
  array elements, generic arguments, auto-property backing storage and boxing targets.
- A byref-like value may not be stored in a closure or captured by an async or iterator state machine.
- A byref-like value may not cross `await` or `yield` suspension points.
- A byref-like value may not escape to a longer-lived local, heap location or return unless the compiler can prove that
  the return lifetime is valid for the source.
- When possible origins have different lifetimes, the shortest lifetime is the maximum lifetime of the value.
- Imported ref-safety metadata controls whether a parameter or return may expose references. Missing or insufficient
  metadata makes the return or escape conservative.
- `ref`, `out`, managed references and byref-like values use separate conversion and overload rules; implicit conversion
  must not hide an escape or lifetime change.
- Generic declarations must reject byref-like constraints and type arguments with invalid lifetime or storage semantics.
- The diagnostic is reported at the type use or declaration that creates the invalid storage or escape.

## Alternatives

- **Restrict support to `Span<T>` and `ReadOnlySpan<T>`.** Rejected as the general design; other CLR byref-like types
  would remain unmodeled and interop behavior would diverge.
- **Use runtime checks.** Rejected because the CLR and lifetime constraints are compile-time properties and runtime
  wrapping would box or store values that cannot use those locations.
- **Ignore ref-safety metadata.** Rejected because it would reject safe imported APIs or allow references to escape.

## Impact

- Compatibility: Existing code is unchanged; newly recognized invalid byref-like placements become compiler and LSP errors.
- Compiler: Requires metadata recognition, storage-context validation, lifetime/ref-safety analysis, and IR emission rules.
- LSP: Completion and hover must label byref-like types and report stable storage and escape diagnostics.
- SDK: Shared semantic and diagnostic metadata may be needed so build and editor behavior match.
- Tests: Imported byref-like types, source `ref struct` declarations, storage restrictions, lifetime escapes, closures,
  suspension points, generics, boxing and overload resolution.

## Open Questions

- Which source syntax is used for a byref-like declaration: `ref struct`, `ref struct` with mutability markers, or a
  separate attribute?
- Should source-declared byref-like types be part of the 1.0 language or a later experimental feature?
- How much of CLR `ScopedRef`, `RequiresLocation`, `ReadOnlySpan` and return ref-safety metadata must Socordia consume?
- Should byref-like values be allowed in `async` state machines only when the compiler can prove no suspension crosses
  the value?
