# Memento Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Implement Memento with caller-managed snapshots and type-owned restoration.

## Motivation

Undo history should not need access to a document's private representation.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class Drawing includes Memento<TSnapshot> { }
```

### Additional Example

Capture a checkpoint before editing and restore it on the same instance.

```sc
let checkpoint = drawing.Capture();
drawing.MoveSelection(offset);
drawing.Restore(checkpoint);
```

## Definition

```sc
class <type> includes Memento<TSnapshot> { ... }
```

Expose Capture and Restore through type-supplied snapshot hooks.

## Behavior

- Return an opaque memento scoped to its originating instance. Reject restoration on another instance. The capture hook must isolate mutable state that needs to be restored.

## Alternatives

Use explicit undo commands when inverse operations are cheaper than copying state.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test independent captures, restoration, and rejection of foreign mementos.

## Open Questions

- Should the type optionally version snapshots for long-lived histories?
