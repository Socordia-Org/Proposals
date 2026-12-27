# Yield Return Iterators

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A function with `yield return` produces its values one by one. The compiler generates a state machine that implements `IEnumerable<T>` or `IEnumerator<T>`, so the function does not run as an ordinary method.

## Motivation

Lazy sequences are common in .NET code. Writing them by hand means implementing enumerators, which is long and error-prone.

## Example Usage

```sc
func evens(limit: i32) -> IEnumerable<i32> {
    for i in 0..limit {
        if (i % 2 == 0) {
            yield return i;
        }
    }
}
```

## Definition

```sc
yield return <value>;
yield break;
```

## Behavior

- `yield` is allowed only in the body of an iterator that returns `IEnumerable<T>` or `IEnumerator<T>`, or their non-generic forms. Elsewhere it is an error.
- Calling the function does not start the body. Only `MoveNext` runs it up to the next `yield`.
- Locals and parameters that live across a `yield` are lifted into fields of the state machine.
- Loops, branches, `try`/`finally`, `defer` and exceptions across suspension points keep their behavior. `finally` runs once on completion, `yield break`, exception or disposal; `yield` inside `catch` or `finally` is rejected.
- The generated type implements `MoveNext`, `Current`, `Dispose` and `GetEnumerator`. `yield break` ends the sequence with `MoveNext` returning `false`.
- Combining with `async` and runtime async is decided in a later stage.
- Diagnostics for invalid return types and misuse of `yield`. Sequence points at the suspension points for the debugger.
- LSP offers completion for `yield`, and provides hover and semantics.

## Alternatives

Collect values into a list first. This loses laziness and can allocate a lot.

## Impact

- Compiler: a state machine generator, lowering of control flow across suspension points.
- Depends on the debug information and code generation work and on the BCL generics and interfaces.
- Tests: `foreach`, manual `MoveNext` calls, nested loops, several iterators and exceptions.

## Open Questions

- None.
