# Query Sequence Operators

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-28

## Summary

Queries gain three more ways to shape or end a sequence: `reverse` reverses the order of the results, and `aggregate first` and `aggregate last` return the first or last result. Later, `collect` ends a query by materialising it into a collection.

## Motivation

Queries can filter, sort and group, but cannot yet read a single end element or reverse the order without a separate call. Code like `from x in xs where x > 2 aggregate first` reads as the question it asks, as in LINQ.

## Example Usage

```sc
let newestFirst =
    from order in orders
    orderby order.Date
    reverse
    select order;

let lastOpen =
    from order in orders
    where order.Open
    aggregate last;
```

## Definition

```sc
from <variable> in <source>
...
orderby <key> [ascending | descending], ...
skip <count>
take <count>
reverse
select <expression>

... aggregate first
... aggregate last
```

## Behavior

- `reverse` reverses the results after the sorting, `skip` and `take`, so it reverses the page that the query selects. It maps to `Enumerable.Reverse`. It takes no arguments and is only a clause when a result form follows it.
- `aggregate first` ends the query with its first result and `aggregate last` with its last. They map to `Enumerable.First` and `Enumerable.Last`.
- `first` and `last` throw on an empty stream, as `min` and `max` do, so the empty case is the same across the aggregates.
- `first` and `last` need no selector. The element type of the stream is the type of the result.
- `reverse` on a source that has no order keeps the order the source has, as LINQ does.

## Alternatives

- A `reverse` with a count, `reverse 3`, which would be a second `take` from the end. Rejected because it is not a LINQ operator and `skip`/`take` already page.
- `firstOrDefault` and `lastOrDefault`. Deferred until there is a decision on defaults for the other aggregates.

## Impact

- Compiler: `reverse` is a flag on the query, lowered to `Reverse` after the paging steps. `first` and `last` extend `AggregateKind` and are lowered like `min` and `max`.
- Formatter: `reverse` is a query keyword, so it starts a new line.
- LSP: `reverse` is offered as a clause, and the caret treats `first` and `last` as results like `sum`.
- Grammar: `reverse` is highlighted as a contextual keyword.
- Tests: reverse after a sort and a page, first and last of a sequence, and the empty-sequence exception for first and last.

## Collect

`collect <kind>` ends a query by materialising its results into a collection. The standard kinds are implemented. The generic form is planned but not implemented yet, so this proposal stays `In Progress` until it is done.

- `collect list` calls `ToList()` and returns a `List<T>`.
- `collect array` calls `ToImmutableArray()` and returns the immutable array `T[]`, which is written `T[]` in Socordia.
- `collect mut array` calls `ToArray()` and returns the mutable array `mut T[]`.
- Like `aggregate`, `collect` takes the place of `select` as the result.
- Not implemented: `collect <type>` for any other type name. The plan is that when the type has a constructor that takes one `IEnumerable<T>` parameter, the query passes its results to that constructor. Until then, any other name is reported as not implemented.

## Open Questions

- Should `firstOrDefault` and `lastOrDefault` follow, and which default do they return?
- Which names does `collect` accept beyond `list`, and how is the type of `collect <type>` resolved from its name?
