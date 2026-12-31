# Mediator Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Implement Mediator as typed in-process message routing.

## Motivation

Form components should communicate without taking direct dependencies on each other.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class FormCoordinator includes Mediator<TMessage> { }
```

### Additional Example

The form publishes a change without knowing which registered components respond to it.

```sc
coordinator.Send(FormChanged);
// Registered handlers refresh validation and the save button.
```

## Definition

```sc
class <type> includes Mediator<TMessage> { ... }
```

Provide registration and synchronous Send(message) to registered handlers.

## Behavior

- Invoke handlers in registration order using a snapshot of the registrations. A registration handle can remove its handler. Exceptions propagate and stop the current delivery.

## Alternatives

Wire collaborators directly for simple one-to-one interactions.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test order, removal, and registration changes during delivery.

## Open Questions

- Should request-response routing be a separate mixin?
