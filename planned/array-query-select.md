# Query Select over Arrays

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

A query can read the elements of an array. `from x in values select f(x)` on an array `T[]` compiles to a projection over
its elements, as it already does for the other sources that have a `Select` method.

## Motivation

The `Mapper` mixin maps a list field element by element, for example `i32[]` to `string[]`, through the converter of its
`@Map`. Today the query does not compile on an array: the compiler reports `No 'Select' method was found for
'ImmutableArray`1[int]'`, and a `from ... select ... into` form inside a mixin is not parsed. The gap is in the language,
not in the mixin, so the same query fails in ordinary code too.

## Example Usage

```sc
func labels(ages: i32[]) -> string[] {
    return from age in ages select age > 30 ? "older" : "younger";
}
```

## Definition

- A query whose source is an array `T[]` (or `ImmutableArray<T>`) is translated to the array's element projection.
- The element type of the array is the element type of the range variable, so `age` is `i32`.
- The result of `select` is an array of the selected type when the query is used where an array is expected.

## Behavior

- The query over an array gives the same result as the query over the same elements in any other source.
- An empty array gives an empty result.
- A query without `select` over an array is an error, as it is for the other sources.

## Alternatives

- Keep arrays out of queries and let the mixin convert lists with an explicit loop form. No loop over elements exists in
  the language today, so this needs its own feature.
- Give the mixin a list conversion attribute that calls a helper method on the target type, such as `Describe(array)`.
  This moves the work into user code and does not fix the gap for other users.

## Open Questions

- Should the `into` continuation of `select` be supported over arrays? Not proposed here.
- Should `IEnumerable<T>`-style sources be covered in the same change? Not proposed here.
