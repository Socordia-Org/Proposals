# TryIndex Mixin

Status: Implemented
Area: Standard Library
Author: Socordia Maintainers
Date: 2026-12-31

## Summary

Add a `TryIndex<T>` mixin to BaseLib for reading from a named array field or an indexer-backed field when an invalid index is an expected outcome.

## Motivation

A search UI may try to read the selected result after the result list shrinks. The caller should be able to handle a missing element without repeating bounds checks or catching an exception.

## Example Usage

```sc
class SearchResults includes TryIndex(Items) {
    let Items: string[];
}

// Given a SearchResults instance named results:
let selected: Option<string> = results.TryGet(0);
```

### Additional Examples

After results shrink, the previous selection may no longer be valid.

```sc
let selected = results.TryGet(previousIndex); // None if the index is now out of range.
```

A type argument can be written explicitly. A non-array field can use the same mixin when its type provides an indexer:

```sc
class IndexedResults includes TryIndex<i32>(Items) {
    let Items: Bag;
}
```

For an indexer-backed field, the indexer owns the invalid-index behavior; the mixin wraps the returned value in `Some`.

## Definition

```sc
class <type> includes TryIndex<T>(<field>) { ... }
class <type> includes TryIndex(<array-field>) { ... }
// Generated member: TryGet(index: i32) -> Option<T>
```

The mixin applies to classes and structs. The argument names an instance field. For an array field, `T` may be
omitted and is inferred from the array element type. For a non-array field, `T` must be supplied explicitly and the
field type must provide an `[]` indexer.

## Behavior

- The index is zero-based. A negative index or an index at or beyond the array length returns `None` without indexing the array.
- A valid index returns `Some(element)`, even when the element equals its type's default value.
- Read from either mutable or immutable arrays without modifying them. Do not change how ordinary indexing or `Collection.At` reports invalid indices.
- For an indexer-backed field, generate `Some(items[index])` without adding array-style bounds checks. The indexer's own semantics determine what happens for an invalid index.
- Diagnose a missing or incompatible backing field and collisions with the generated member.
- The generated `TryGet` has the explicit element type `T` for indexer-backed fields and the inferred array element type for array-backed fields.

## Alternatives

Use an explicit bounds check at each call site, or call the existing indexer when an invalid index should remain an error.

## Impact

- BaseLib: opt-in helper that can compose with `Collection` without adding a setter or changing existing APIs.
- Compiler and LSP: validate named-field binding and discovery of the generated method using existing mixin mechanisms. The general mixin script function `hasOperator(type, "[]")` exposes indexer detection. No SDK setting is proposed.
- Tests: valid lookups including a default-valued element, negative and past-end indices, empty arrays, composition with `Collection`, inferred type arguments, and an indexer-backed field.

## Open Questions

- Should a later version add a standard safe-indexer contract so indexer-backed fields can report invalid indices as `None`, rather than delegating that behavior entirely to the indexer?
