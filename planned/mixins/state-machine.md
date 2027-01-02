# StateMachine Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Apply the State pattern to objects with a finite set of states.

## Motivation

Order workflows otherwise repeat transition lookup and validation in each operation.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class Order includes StateMachine<State, Trigger> { }
```

### Additional Example

A pending order cannot ship before payment. The trigger can succeed after payment if its guard passes.

```sc
order.TryFire(Ship); // Rejected while pending.
order.TryFire(Pay);
order.TryFire(Ship); // Accepted once paid if the guard passes.
```

## Definition

```sc
class <type> includes StateMachine<State, Trigger> { ... }
```

Expose the current state and TryFire(trigger). The type supplies the initial state and transition table.

## Behavior

- Reject unknown triggers and false guards without changing state. Run the selected action before committing the new state; an exception leaves the state unchanged but does not roll back action side effects.

## Alternatives

Use handwritten state objects when states need substantially different behavior.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test valid transitions, rejected guards, and failing actions.

## Open Questions

- Should firing a trigger from within a transition action be rejected?
