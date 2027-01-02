# Catch With When Filter

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `catch` clause can have a `when` filter before its body. The filter is an expression that decides whether the handler runs, and it is evaluated by the runtime while it searches for a handler.

## Motivation

Some exceptions must be handled only for certain properties of the exception. Without a filter, the handler catches everything of the type and rethrows, which loses the original stack state and the order of `finally` blocks.

## Example Usage

```sc
try {
    load();
} catch (e: Exception) when (e.Message == "retry") {
    print("Retry requested");
} catch (e: Exception) {
    print(e.Message);
}
```

## Definition

```sc
catch (<name>: <type>) when (<boolean expression>) { <body> }
```

## Behavior

- Handlers are checked in source order. First the exception type must match, then the filter is evaluated once.
- The exception variable is visible in the filter and in its handler.
- A `false` result, or a filter that throws, lets the runtime keep searching with the original exception.
- Without a matching handler the exception is propagated.
- The filter is emitted as a real CLR filter region, not as a condition in the catch body. The runtime evaluates it during the search, before it unwinds the stack and runs inner `finally` blocks.
- A missing filter expression or missing parentheses are reported at `when`.
- A filter that is not `bool` is reported at the expression.
- A handler that can never run is reported at its clause, for example after an unfiltered handler of the same type. An earlier filtered handler does not make a later one unreachable.

## Alternatives

Rewrite the filter as an `if` inside the catch body and rethrow. This changes when `finally` blocks run and loses the original exception context.

## Impact

- Compatibility: existing `catch` clauses are unchanged.
- Compiler: the code generation for `try`, `catch`, `finally` and filter regions, including early exits. The regions of `try`, `catch` and `finally` exist since the [exceptions](./exceptions.md) proposal, with `leave` for `return`, `break` and `continue`; a filter adds a filter block to the guard of its clause.
- LSP: `when` is offered after the catch signature, and the exception variable is resolved in the filter.
- Tests: a matching type with `true` and `false`, a type mismatch without a filter call, several handlers, an exception inside the filter, and propagation without a match. A runtime test records the order of filter, inner `finally` and handler. A metadata test checks the filter region.

## Open Questions

- Should a filter be allowed to read locals that the handler body later changes?
