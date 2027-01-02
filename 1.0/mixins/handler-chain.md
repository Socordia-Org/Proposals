# HandlerChain Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

A generic mixin implements Chain of Responsibility with explicit handled and unhandled outcomes.

## Motivation

An importer should try registered handlers without treating a default result as an unhandled request.

## Example Usage

```sc
class Importer includes HandlerChain<TRequest, TResult> { }

chain.AddHandler(10, (request: TRequest) => Option<TResult>::Some(value));
chain.AddHandler(20, (request: TRequest) => Option<TResult>::None());

let result = chain.TryHandle(input);
```

### Additional Example

If the CSV handler declines a file, the chain tries the JSON handler. A handled empty document still stops the chain.

```sc
let result = importers.TryHandle(input);
```

## Definition

```sc
class <type> includes HandlerChain<TRequest, TResult> { ... }
```

Expose:

```sc
mut func AddHandler(priority: i32, handler: System.Func<TRequest, Option<TResult>>) -> none
func TryHandle(request: TRequest) -> Option<TResult>
```

## Behavior

- Stop at the first handled outcome, including a default-valued result. If none handles the request, return unhandled. Propagate handler exceptions.
- Lower priority values run earlier.
- Equal priorities keep registration order.
- `Option<TResult>::Some(value)` means handled; `Option<TResult>::None()` means unhandled.

## Alternatives

Use a conditional chain when the handlers are fixed.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test priority, default-valued handled results, and the unhandled case.

## Open Questions

- Should callers be allowed to modify the chain after construction?
