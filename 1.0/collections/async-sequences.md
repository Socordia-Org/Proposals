# Async Sequences

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Asynchronous sequences use the .NET contracts `IAsyncEnumerable<T>` and `IAsyncEnumerator<T>`. The first stage consumes imported sequences with `await for`. A later stage declares asynchronous iterators with `yield return`.

## Motivation

Streams such as network data or file lines produce values over time. Consuming them with `await for` avoids blocking and loading everything into memory first.

## Example Usage

```sc
async func print_lines(stream: IAsyncEnumerable<string>) -> Task {
    await for line in stream {
        print(line);
    }
}

async func read_lines() -> IAsyncEnumerable<string> {
    let first = await read_first_line();
    yield return first;
}
```

## Definition

```sc
await for <variable> in <sequence> <block>
async func <name>(...) -> IAsyncEnumerable<T> { ... yield return <value>; yield break; }
```

## Behavior

- Consuming: `await for` is allowed only in asynchronous bodies. The source is evaluated once, the enumerator is obtained, and `MoveNextAsync()` is awaited per iteration.
- After the enumerator is obtained, `DisposeAsync()` is awaited at a normal end, at `break`, at `return`, and when an exception occurs. `continue` continues the loop.
- No buffering and no automatic parallelization.
- Producing: `yield return` yields one element, `yield break` ends the sequence. The body starts only when the sequence is enumerated, not when the function is called.
- `await` and `yield` must not carry byref-like values across the suspension point (see the Span proposal).
- An optional cancellation token from `WithCancellation(token)` is accepted through the asynchronous enumeration pattern. The producer side supports `@EnumeratorCancellation` for the token parameter. No token is taken implicitly from the environment.
- Errors: synchronous bodies, sources that are not asynchronously enumerable, and wrong element types are reported at the affected place.

## Alternatives

Only collect everything into a list first. This blocks until the whole sequence is available.

## Impact

- Compiler: the parser reads `await for` as a loop marked as an await loop. The lowering rewrites it into the enumerator protocol inside `try`/`finally` (`AwaitForLowerer`). A state machine for `yield` is a later stage.
- Blocked: the lowering calls `GetAsyncEnumerator()`, whose `CancellationToken` parameter has a default. The compiler reads a default only from a method it defines, and Cilica exposes parameter defaults only on `MethodDef`, not on a referenced method. Until the default is read for referenced methods, the lowering fails with an IR verification error.
- Depends on `async`/`await` and on the iterator syntax from the iterator proposal.
- LSP: `await` is offered after `for` in asynchronous bodies, and the loop variable type is known.
- Tests: C# and Socordia sequences in both directions, a lazy start, step-by-step arrival, and exactly one asynchronous disposal when a loop ends through `break`, an exception, or cancellation.

## Open Questions

- Should async LINQ be part of this stage? It is currently a separate step.
- Which stage does the first implementation cover? Decided: consuming only, with `await for`. Producing with `yield return` is a later stage.
- How are default parameter values read for referenced methods? Needed before `await for` can call `GetAsyncEnumerator()`, and it affects every call to an optional parameter of a referenced library.
