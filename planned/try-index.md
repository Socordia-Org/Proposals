# TryIndex Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a `TryIndex<T>` mixin to BaseLib for reading from a named array field when an out-of-range index is an expected outcome.

## Motivation

A search UI may try to read the selected result after the result list shrinks. The caller should be able to handle a missing element without repeating bounds checks or catching an exception.

## Example Usage

```sc
class SearchResults includes TryIndex<string>(Items) {
    let Items: string[];
}

// Given a SearchResults instance named results:
let selected = results.TryGet(0);
```

### Additional Example

After results shrink, the previous selection may no longer be valid.

```sc
let selected = results.TryGet(previousIndex); // None if the index is now out of range.
```

## Definition

```sc
class <type> includes TryIndex<T>(<array-field>) { ... }
// Generated member: TryGet(index: i32) -> Option<T>
```

The mixin applies to classes and structs. The argument names an instance array field with element type `T`.

## Behavior

- The index is zero-based. A negative index or an index at or beyond the array length returns `None` without indexing the array.
- A valid index returns `Some(element)`, even when the element equals its type's default value.
- Read from either mutable or immutable arrays without modifying them. Do not change how ordinary indexing or `Collection.At` reports invalid indices.
- Diagnose a missing or incompatible backing field and collisions with the generated member.

## Alternatives

Use an explicit bounds check at each call site, or call the existing indexer when an invalid index should remain an error.

## Impact

- BaseLib: opt-in helper that can compose with `Collection` without adding a setter or changing existing APIs.
- Compiler and LSP: validate named-field binding and discovery of the generated method using existing mixin mechanisms. No SDK setting is proposed.
- Tests: valid lookups including a default-valued element, negative and past-end indices, empty arrays, and composition with `Collection`.

## Open Questions

- Should a later version support list-backed storage, or should it remain array-only?
