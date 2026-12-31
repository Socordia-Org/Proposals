# Composite Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Implement the Composite pattern for types that share a contract with their children.

## Motivation

A drawing client should invoke the same operation on individual shapes and groups.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class Group includes Composite<T> { }
```

### Additional Example

Drawing a group draws its children in insertion order. A nested group draws its own children before the outer group continues.

```sc
group.Add(background);
group.Add(icons);
group.Draw(canvas);
```

## Definition

```sc
class <type> includes Composite<T> { ... }
```

Manage children of type T and provide a helper that applies an operation to each child.

## Behavior

- Visit children in insertion order and stop on exceptions. Leaf types need no mixin. The caller must keep the hierarchy acyclic.

## Alternatives

Handwrite traversal in each composite type.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test nested groups, ordering, and empty groups.

## Open Questions

- Should the API enforce acyclicity or leave it to the owner?
