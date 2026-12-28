# Query Call Clause

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-28

## Summary

A query can apply any `Enumerable` method to its results with a `call` clause, so a complex query does not need to be split into two statements to call a method on its result.

## Motivation

Methods such as `Zip`, `Concat`, `TakeWhile` or `Any` are not query clauses, so a query that needs one has to end, be stored in a variable, and be continued by a separate call. That breaks a single expression into several statements and hides the flow of the query.

## Example Usage

```sc
let pairs =
    from x in xs
    where x > 1
    call Zip(ys)
    select x;

let hasLarge =
    from x in values
    call TakeWhile(v => v < 10)
    aggregate count;
```

## Definition

```sc
from <variable> in <source>
...
call <Method>(<argument>, ...)
...
select <expression> | group ... | chunk ... | collect ... | aggregate ...
```

## Behavior

- `call Method(args)` applies `Enumerable.Method` to the stream so far. The stream is the first argument, and the arguments in parentheses follow it.
- The arguments are expressions in the scope of the query, so they can read the variables bound before the clause.
- A method that returns a sequence continues the query, so the clauses after it see its elements, as after `distinct` or `skip`.
- A method that returns a scalar, such as `Any` or `Count`, ends the query, as `aggregate` does. Any clause after it is an error.
- A lambda argument, such as `TakeWhile(v => v < 10)`, takes the element of the stream as its parameter. The lambda can read the variables bound before the clause.
- A name that `Enumerable` does not have is an error at the clause: `'Foo' is not a method of Enumerable`.
- An overload is chosen by the argument types, with the stream as the source. When no overload fits, the error names the method and the stream element.
- The clause is lowered to a call of the method, so it is deferred and runs the way the method runs in C#.

## Alternatives

- The pipeline operator `|>`. It passes a value as the first argument, but the query would still end before the call, so it does not cover a query that continues after the method. Rejected because the call must stay in the query syntax.
- A search of all `Enumerable` methods for any unknown name. Rejected because a misspelled method would then fail only when the call does not match, with an unclear error.

## Impact

- Compiler: a new clause `CallClause` in the AST, parsed among the clauses before the result, and lowered to the method call with the stream as the first argument.
- Formatter: `call` is a query keyword, so it starts a new line like the other clauses.
- LSP: `call` is offered as a clause, and completion of method names lists the `Enumerable` methods.
- Grammar: `call` is highlighted as a contextual keyword.
- Tests: a sequence-returning call that continues the query, a scalar call that ends it, a lambda that reads a binding, and an unknown name reported as an error.

## Related Decisions

- 2026-12-28: A query may contain several `where` clauses. Each one is a filter stage, applied in the order written, and lowers to a chained `Where`, as in C#. This is implemented and is not part of the call clause.

## Open Questions

- Should `call` also accept methods of extensions defined in the project, not only `Enumerable`?
- Should a `call` after a scalar result be an error at the clause, or be checked where the scalar ends the query?
