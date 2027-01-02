# Fixed Statement

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-29

## Summary

A `fixed` statement pins a managed array for the duration of a block and gives a pointer to its first element. It lets
pointer code work on array memory, the way `stackalloc` lets it work on stack memory. The syntax is `let` inference:
`fixed let p = numbers { ... }`.

## Motivation

Pointers and `stackalloc` exist now, but a pointer into an array cannot be taken safely. The garbage collector may move
a managed array while the pointer is held, so the pointer would become invalid. Native interop and tight loops over
array data need a pointer that stays valid for a known block.

## Example Usage

```sc
let numbers : mut i32[] = [2, 3, 5, 8];

fixed let p = numbers {
    p[1] = 30;
}
```

## Definition

```ebnf
<fixed_statement> ::= "fixed" "let" <name> "=" <expression> <block>
```

`<expression>` must be an array of an unmanaged element type. The pointer `p` has type `T*`, where `T` is the element
type of the array. `p` is read-only in the sense that it cannot be reassigned inside the block.

## Behavior

- The array is pinned for the duration of the block and unpinned when the block ends, including when it is left by
  `return`, `break`, `continue` or an exception.
- `p` points to the first element. `p[i]` and `*p` access the elements the same way as in the pointer chapter.
- A `fixed` block must not hold `p` after it ends. Using `p` after the block is undefined behaviour, as in C#.
- The array expression must be an array. Any other type is an error.
- The element type must be unmanaged. A managed element type such as `string` is an error.
- `fixed` accepts both array kinds. For a `mut T[]` the pointer is a plain `T*` and can be written. For an immutable
  `T[]` the pointer is a `ReadonlyPointer<T>`, a wrapper type in `Socordia.Base` that gives read access and no write
  access.
- `ReadonlyPointer<T>` holds the address of the first element. It overloads the indexer `this[int]` and the
  dereference operator `*`, both of which read the element. It has no setter and no operator that writes, so a write
  through it is a compile error, not a runtime one.
- The raw address is not exposed. No member of `ReadonlyPointer<T>` returns the pointer, so callers cannot convert it
  back to a `T*`.

## Alternatives

- **`fixed (i32* p = numbers) { ... }`**, the C# form. Rejected for this proposal because the rest of the language
  declares values with `let`, and the type of `p` is always the element pointer.
- **`fixed (p = &numbers[0]) { ... }`**. Rejected because `&` on an array element is not defined in Socordia yet and
  would need its own proposal.

## Impact

- Compatibility: `fixed` becomes a keyword, so existing code that uses `fixed` as a name must be renamed.
- Compiler: pinned locals are needed. Cilica's `LocalSlot` exposes `IsPinned`, so the pinned flag is set on the slot
  that holds the array.
- Socordia.Base: a new `ReadonlyPointer<T>` type, one file for the type, with an overloaded indexer and dereference
  operator and no public member that exposes the pointer. The compiler's read path for immutable arrays creates it, so
  `Socordia.Base` must be referenced by `fixed`.
- LSP and SDK: the keyword needs highlighting in the extension grammar, and the completion list must offer it inside
  blocks.
- Tests: a write through the pointer, reads of the pinned array after the block, pinning across an early `return`, an
  error for a managed element type, and an error for a non-array expression.

## Open Questions

- Should `fixed` require an `unsafe` marker, as in C#, or is an unmarked pointer use allowed?
- Should the pointer type be written in the statement, as in `fixed (i32* p = numbers)`, once the `let` form is in place?
- The read-only pointer for an immutable `T[]` is `ReadonlyPointer<T>` in `Socordia.Base`. A plain `T*` allows writes,
  so the read-only case needs its own type. The type is planned here and is not implemented yet.
