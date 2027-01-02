# Stack Allocation

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-29

## Summary

`stackalloc T[count]` reserves a block for `count` elements on the stack, as C# does. The result is a pointer to the
first element, or a span over the block, depending on the declared type. `mut` makes the block writable.

## Motivation

Code that needs a small temporary buffer should not allocate on the heap. Stack memory is freed when the method
returns, so no garbage is produced. Pointers and spans over that memory let the same code run with or without
unsafe pointer access.

## Example Usage

```sc
let buffer : i32* = stackalloc i32[4];
buffer[1] = 7;
let first : i32 = *buffer;

let writable = stackalloc mut i32[4];
writable[1] = 7;

let readable = stackalloc i32[4];
let zero : i32 = readable[0];
```

## Definition

```ebnf
<stackalloc_expression> ::= "stackalloc" "mut"? <type> "[" <expression> "]"
```

## Behavior

- The block holds `count` elements of the element type and lives until the method returns.
- The element type must be unmanaged. A managed type such as `string` is a compile error.
- The result type depends on the declared type:
  - A declared pointer `T*` gives a pointer to the first element.
  - A declared `System.Span<T>` gives a span, and the block must be `stackalloc mut`.
  - A declared `System.ReadOnlySpan<T>` gives a read-only span, for a block without `mut`.
- Without a declared type, `stackalloc mut` infers `Span<T>` and `stackalloc` without `mut` infers `ReadOnlySpan<T>`.
- `ptr[i]` reads or writes the element at the pointer plus `i` elements. The offset is computed in bytes from the size of
  the element type.
- `*ptr` reads the element the pointer points at, the same as `ptr[0]`.
- Pointer indexing is not bounds-checked. Span indexing uses the bounds of the span.
- `stackalloc` has no array form. It never produces a `T[]` or `mut T[]`, only a pointer or a span.
- Arrays convert implicitly to spans, as in C#: `T[]` converts to `ReadOnlySpan<T>`, and `mut T[]` converts to
  `Span<T>` and `ReadOnlySpan<T>`. This conversion is decided but not implemented yet.

## Alternatives

- **Always a span.** Rejected. Some interop needs a raw address, and C# users expect a pointer.
- **Writable by default.** Rejected. `mut` marks the block as writable, matching `mut T[]` for arrays.
- **Heap allocation through the GC.** Rejected. The purpose is to avoid heap allocation for short-lived buffers.
- **An array result, `T[]` or `mut T[]`.** Rejected. An array is a heap object, so it would undo the point of the stack
  block. Code that needs an array uses `mut T[]` directly.

## Impact

- Compiler: `stackalloc` is a keyword and an expression. It lowers to the Cilica `Alloca` intrinsic, with the pointer
  retyped to `T*`. Spans are built with the span constructor over that pointer.
- Span indexing reads and writes through the reference that the span's indexer returns.
- Tests: `StackallocTests` covers pointer read and write, dereference, the mutable span, the inferred read-only span,
  and the declared read-only span.
- LSP and extension: the keyword is highlighted in the extension grammar.

## Open Questions

- A `Span<T>` written through an indexer that is only reachable from a `ReadOnlySpan<T>` is not yet a compile-time
  error. The `mut` rule is enforced by the type, not by a separate diagnostic.
- Pointer arithmetic on a raw `T*` beyond indexing, such as adding an offset directly, is not part of this proposal.
- The span overlap with `planned/span-and-readonly-span.md` is intentional for now: stackalloc gives the first span
  values, the general span feature still needs lifetime checks.
