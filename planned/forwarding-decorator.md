# ForwardingDecorator Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Generate forwarding members for the Decorator pattern while allowing custom overrides.

## Motivation

A repository wrapper should add logging to one operation without rewriting every interface member.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class LoggingRepository includes ForwardingDecorator<T> { }
```

### Additional Example

The wrapper customizes Save to log writes; Find still forwards directly to the inner repository.

```sc
let existing = loggingRepository.Find(id);
loggingRepository.Save(updated);
```

## Definition

```sc
class <type> includes ForwardingDecorator<T> { ... }
```

Take an inner object of interface type T and implement T on the including type.

## Behavior

- Forward supported interface methods unless the host supplies a matching implementation. Preserve overload signatures and results. Diagnose unsupported members rather than generating partial implementations.

## Alternatives

Write forwards manually for small interfaces.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test overloads, custom methods, and unsupported interface shapes.

## Open Questions

- Which member shapes beyond ordinary methods should the initial version support?
