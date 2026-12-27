# Async And Interpolation Runtime Helpers

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add runtime helper types for `async`/`await` and string interpolation to `Socordia.Runtime`.

## Motivation

Compiler lowering needs stable runtime contracts, and library authors need the same helpers for custom awaitables, async iteration and interpolated string handling. Scattered internal helpers make the runtime hard to document and reuse.

## Example Usage

```sc
let text = interpolate("value: {value}, count: {count}");
let result = await <AsyncHelper>.Run(<operation>);
```

## Definition

```sc
<AsyncHelper>.<<Method>><T>(...)
<string-interpolation-handler>(<parts>...)
```

## Behavior

- Helper types centralize continuation scheduling, awaitable matching and cancellation support used by lowering.
- String interpolation uses the same conversion and format handling at compile time and in library code.
- Helpers are public where library authors need them and internal where only lowering uses them.
- APIs document ownership, exception propagation and cancellation behavior.
- Existing async/await and interpolation programs keep their current output and behavior.
- No reflection or dynamic invocation is introduced into the standard helpers.

## Alternatives

Keep helpers private to the compiler. A documented runtime surface reduces duplicated contracts and supports advanced library scenarios.

## Impact

- Standard Library: runtime types, conversion helpers and API documentation.
- Compiler: lowering references the documented helper APIs.
- Tests: async completion, exception and cancellation paths; interpolation formats, escaping and null handling.

## Open Questions

- Which async helpers must be public for custom awaitables?
- Should interpolation helpers follow C# `DefaultInterpolatedStringHandler` semantics or a simpler contract?
