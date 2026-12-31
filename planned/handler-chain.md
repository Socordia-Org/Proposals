# HandlerChain Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Implement Chain of Responsibility with explicit handled and unhandled outcomes.

## Motivation

An importer should try registered handlers without treating a default result as an unhandled request.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class Importer includes HandlerChain<TRequest, TResult> { }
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

Expose TryHandle(request) over an ordered sequence of typed handlers.

## Behavior

- Stop at the first handled outcome, including a default-valued result. If none handles the request, return unhandled. Propagate handler exceptions.

## Alternatives

Use a conditional chain when the handlers are fixed.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test priority, default-valued handled results, and the unhandled case.

## Open Questions

- Should callers be allowed to modify the chain after construction?
