# ChangeTracking Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin implementing .NET's `IChangeTracking` interface with explicit change marking.

## Motivation

An editor needs to know whether an object has unsaved changes without keeping a separate flag in every model.

## Example Usage

```sc
class Document includes ChangeTracking {
    // A method calls self.MarkChanged() after changing document state.
}
```

### Additional Example

After editing a document, the save action persists the changes before clearing the dirty flag.

```sc
if (document.IsChanged) {
    repository.Save(document);
    document.AcceptChanges();
}
```

## Definition

```sc
class <type> includes ChangeTracking { ... }
// Generated: IsChanged, AcceptChanges(), and protected MarkChanged()
```

## Behavior

- A new instance starts clean. `MarkChanged()` sets `IsChanged` to true, and `AcceptChanges()` resets it to false. Both operations are idempotent.
- Mutating members decide when to mark a change. Direct writes are not intercepted, and reverting a value does not automatically clear the flag.
- Accepting changes does not save, snapshot, or restore values. No notifications or thread-safety guarantees are provided.

## Alternatives

Automatically intercept writes or compare snapshots. Explicit marking avoids compiler rewriting and snapshot overhead.

## Impact

- BaseLib: new opt-in mixin for classes. Like `Freezable`, it uses an explicit helper rather than intercepting writes.
- Compiler and LSP: use existing mixin expansion and member discovery; no SDK setting is proposed.
- Tests: exercise the clean, dirty, and reset states through `IChangeTracking` and verify that unmarked writes leave the flag unchanged.

## Open Questions

- Should composition with `NotifyPropertyChanged` notify observers when `IsChanged` changes?
