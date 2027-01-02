# LINQ Query Expressions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A query is an expression that begins with `from`, as in C#, and runs over sequences using the .NET LINQ operators. Explicit types use the Socordia form `from n: i32 in numbers`.

## Motivation

LINQ is the standard way to query collections in .NET. Socordia code that reads like C# LINQ is easier to learn and to review.

## Example Usage

```sc
let names =
    from customer in customers
    where customer.Active
    let name = customer.Name
    orderby customer.Score descending, name ascending
    select name;
```

## Definition

```sc
from <variable> in <source>
where <bool expression>
let <variable> = <expression>
orderby <key> [ascending | descending], ...
select <expression>
```

The core also includes:

- `join ... on ... equals ...` and `join ... into ...` (group join).
- `group ... by ... into ...`.
- Query continuation with `into`, for `select ... into` and `group ... into`.
- `distinct by`, `skip` and `take`.
- `from item at index in items` and nested `from`.
- `aggregate sum`, `aggregate count`, `aggregate min`, `aggregate max` and `aggregate average`.

There are no extension clauses. Every clause above ships in the core.

## Behavior

- Queries over `IEnumerable<T>` map to the existing .NET LINQ operators. There is no separate query runtime.
- Sequence queries are deferred. Sorting and grouping may buffer when enumerated, as in .NET.
- An explicitly typed source is an element cast (`Cast<T>`), not `OfType<T>` and not an implicit number conversion.
- `select ... into result` and `group ... into result` start a new query scope, so earlier query variables are no longer visible.
- With `join ... into matches`, the left variables stay visible, and the right single value is replaced by the group.
- `where` must be `bool`.
- An unrelated source, incompatible join keys, a variable outside its scope, or a missing `select` are errors at the clause.
- `skip` and `take` take an `i32` count and run after the sorting, so they page the sorted results. `distinct by` keeps the first element per key in input order and runs before the sorting. Sorting is stable so that pages are reproducible.
- A nested `from name in source` after the first `from` pairs each element with the elements of `source`, as `SelectMany` does in C#. The source may read the variables before it.
- `from item at index in items` binds a zero-based index. It is part of the core.
- `aggregate sum`, `aggregate count`, `aggregate min`, `aggregate max` and `aggregate average` end a query with a scalar in place of `select`. They take no arguments, so the aggregate is over the elements of the stream. `min`, `max` and `average` throw on an empty stream, as LINQ does. `average` always yields `f64`.
- `IQueryable<T>` is not supported until expression trees exist. Until then, the compiler reports provider queries as unsupported instead of silently running them on the client.

## Alternatives

A dedicated query runtime. It would duplicate LINQ and make interop with C# harder.

## Impact

- Compatibility: `from`, `where`, `select`, `orderby` and `join` become contextual keywords. `from` in unit rules and `where` in constraints keep their meaning.
- Compiler: lowering of query clauses to LINQ operator calls.
- LSP: the visible typed query variables are offered at each clause.
- Tests: order, results, query continuation and deferred evaluation compared with equivalent .NET LINQ, plus page boundaries and duplicate keys.

## Open Questions

- None.

## Decision

- 2026-12-28: Every implemented clause ships in the core. There are no extension clauses.
- 2026-12-28: `left join` and composite join keys (`on (a, b) equals (c, d)`) are rejected and are not part of this proposal.
