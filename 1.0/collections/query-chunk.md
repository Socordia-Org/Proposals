# Query Chunk

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-28

## Summary

A query can end with `chunk <size>` to group its results into arrays of at most `size` elements, using the LINQ `Chunk` operator. It is a result form, like `select` and `aggregate`, so it ends the query.

## Motivation

Batching is common: sending records in groups, paging through data in fixed-size blocks, or processing a sequence in parts. LINQ offers `Chunk` for this, but a query cannot yet express it.

## Example Usage

```sc
let batches =
    from order in orders
    where order.Open
    chunk 100;

let firstBatch =
    from order in orders
    chunk 100 into batch
    select batch.Length;
```

## Definition

```sc
from <variable> in <source>
...
chunk <size> [into <name>] [select <expression>]
```

## Behavior

- `chunk <size>` ends the query with `IEnumerable<T[]>`, where each array holds up to `size` consecutive results. It maps to `Enumerable.Chunk`.
- `size` is an `i32` and must be greater than zero. A non-positive size throws, as in LINQ.
- The last array holds fewer than `size` elements when the count does not divide evenly. It is kept, as in LINQ.
- `chunk <size> into <name>` continues the query over the chunks. The clauses after `into` see only `name`, which is the array of one chunk.
- A chunk is deferred like the rest of the query. It buffers one chunk at a time when enumerated.
- `chunk` takes the place of `select`, so it is the result of the query.
- The size is read as a number literal. A size held in a variable is not recognised yet, so `chunk size` is not parsed as a chunk.

## Alternatives

- Make `chunk` a separate clause before `select`. It would need its own scope rule for the element type, so the result form is simpler.
- Require `into` for every chunk. The bare form matches LINQ and needs no extra name.

## Impact

- Compiler: a new result form `ChunkClause` in the AST, parsed in `ParseQueryResult`, lowered to `Chunk(size)`.
- Formatter: `chunk` is a query keyword, so it starts a new line like the other clauses.
- LSP: `chunk` is offered as a clause, and the caret treats it as a result like `select`.
- Grammar: `chunk` is highlighted as a contextual keyword.
- Tests: chunk sizes that divide and do not divide the count, a size of zero, `into` continuation, and the formatter.

## Open Questions

- None.
