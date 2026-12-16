# Async Sequences

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

Asynchronous sequences use the .NET contracts `IAsyncEnumerable<T>` and `IAsyncEnumerator<T>`. The first stage consumes imported sequences with `for await`. A later stage declares asynchronous iterators with `yield return`.

## Motivation

Streams such as network data or file lines produce values over time. Consuming them with `for await` avoids blocking and loading everything into memory first.

## Example Usage

```
async func print_lines(stream: IAsyncEnumerable<string>) -> Task {
    for await line in stream {
        print(line);
    }
}

async func read_lines() -> IAsyncEnumerable<string> {
    let first = await read_first_line();
    yield return first;
}
```

## Definition

```
for await <variable> in <sequence> <block>
async func <name>(...) -> IAsyncEnumerable<T> { ... yield return <value>; yield break; }
```

## Behavior

- Consuming: `for await` is allowed only in asynchronous bodies. The source is evaluated once, the enumerator is obtained, and `MoveNextAsync()` is awaited per iteration.
- After the enumerator is obtained, `DisposeAsync()` is awaited at a normal end, at `break`, at `return`, and when an exception occurs. `continue` continues the loop.
- No buffering and no automatic parallelization.
- Producing: `yield return` yields one element, `yield break` ends the sequence. The body starts only when the sequence is enumerated, not when the function is called.
- `await` and `yield` must not carry byref-like values across the suspension point (see the Span proposal).
- An optional cancellation token from `WithCancellation(token)` is accepted through the asynchronous enumeration pattern. The producer side supports `@EnumeratorCancellation` for the token parameter. No token is taken implicitly from the environment.
- Errors: synchronous bodies, sources that are not asynchronously enumerable, and wrong element types are reported at the affected place.

## Alternatives

Only collect everything into a list first. This blocks until the whole sequence is available.

## Impact

- Compiler: a state machine for `yield`, and a lowering of `for await`.
- Depends on `async`/`await` and on the iterator syntax from the iterator proposal.
- LSP: `await` is offered after `for` in asynchronous bodies, and the loop variable type is known.
- Tests: C# and Socordia sequences in both directions, a lazy start, step-by-step arrival, and exactly one asynchronous disposal when a loop ends through `break`, an exception, or cancellation.

## Open Questions

- Should async LINQ be part of this stage? It is currently a separate step.
