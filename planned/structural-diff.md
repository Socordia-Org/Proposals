# StructuralDiff Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin that reports which selected fields differ between two instances of the same type.

## Motivation

A settings editor needs the old and new values for each changed field. An equality check can only tell it whether anything changed.

## Example Usage

```sc
class Settings includes StructuralDiff(Volume, Theme) {
    let mut Volume: i32;
    let mut Theme: string;
}
```

### Additional Example

If only the volume changed, the comparison contains one entry.

```sc
let changes = savedSettings.Diff(editedSettings);
// Example entry: Volume, old value 3, new value 5.
```

## Definition

```sc
class <type> includes StructuralDiff(<field>, ...) { ... }
// Proposed API: Diff(other: <type>) -> StructuralChange[]
// Each entry contains the field name, old value, and new value.
```

## Behavior

- Compare explicitly selected instance fields with `EqualityComparer<T>.Default` for each field's type. Report differences in selection order, using the receiver as the old value.
- Return an empty result when all selected fields compare equal. Report invalid or duplicate field names at compile time.
- Do not recurse into object graphs, clone values, or modify either instance. Reference-valued entries are not snapshots.

## Alternatives

Use reflection at runtime or handwrite each comparison. Reflection provides a less explicit selection contract, while handwritten diffs repeat the same logic.

## Impact

- BaseLib: new opt-in mixin and a result type. `EqualityBy` already demonstrates single-field selection by name; the multi-field form needs validation against current template support.
- LSP: selected names and the generated `Diff` member should be discoverable. No SDK setting is proposed.
- Tests: changed and unchanged fields, selection order, null field values, and invalid field names.

## Open Questions

- Should a later version support properties or custom comparers?
