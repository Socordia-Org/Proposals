# Query Select over Arrays

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

A query can read the elements of an array. `from x in values select f(x)` on an array `T[]` compiles to a projection over
its elements, as it already does for the other sources that have a `Select` method.

## Motivation

The `Mapper` mixin maps a list field element by element, for example `i32[]` to `string[]`, through the converter of its
`@Map`. A query over an array is the way to write that.

The first reading of the problem was wrong. Queries over arrays already compile and run; `QueryExecutionTests` covers
them. The failure `No 'Select' method was found for 'ImmutableArray`1[int]'` came from a source file without
`import System.Linq;`, because the `Select` extension lives in that namespace. The fix is the import, not a language
change.

## Findings

- A query over `i32[]` with `select` compiles once `System.Linq` is imported. Test `Query_OverArray_SelectsEachElement`
  checks the values, `40` and `80`.
- A `select` whose value is a conditional (`age > 30 ? "older" : "younger"`) inside a query fails with
  `Block must end with a valid terminator`. The type probe in `TernaryResultType` emits its terminator with the return
  type of the enclosing method, which is wrong inside a query. This is a separate compiler defect and is not fixed here.

## Example Usage

```sc
import System.Collections.Generic;
import System.Linq;

func doubled(ages: i32[]) -> IEnumerable<i32> {
    return from age in ages select age * 2;
}
```

## Definition

- A query whose source is an array `T[]` (or `ImmutableArray<T>`) is translated to `Select` over the array's elements.
- The element type of the array is the element type of the range variable, so `age` is `i32`.
- The `System.Linq` import is needed, because the `Select` and `Where` methods it provides are the ones the query calls.

## Behavior

- The query over an array gives the same result as the query over the same elements in any other source.
- Values are checked in `QueryExecutionTests` and `Query_OverArray_SelectsEachElement`.

## Alternatives

- A loop form over the elements of an array in a mixin. No such loop exists in the language today, and a query already
  covers the case.
- A helper method on the target type that takes the whole array. This moves the work into user code.

## Open Questions

- The conditional `select` inside a query fails with a terminator error in `TernaryResultType`. Fixing that is a separate
  defect, which the list mapping will need when the converter is a conditional.
