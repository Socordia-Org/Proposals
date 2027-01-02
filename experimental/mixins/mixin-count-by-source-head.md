# Mixin Count By Source Head

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin count the attributes of a given name whose first argument begins with a given head. The function is generic: it
names no attribute of its own. This lets `Mapper` decide, for a nested
source field such as `Address`, whether any mapping goes into it, so that `ToSource` can rebuild the nested object only when
there is something to put in it.

## Motivation

`$attributeCount` counts attributes by their target name. A nested rebuild needs the opposite question: for the source field
`Address`, are there mappings whose source path starts with `Address.`? Without that answer the template cannot choose between
building the nested `Address` and leaving it `none`, as `mapper-nested-rebuild.md` requires.

## Example Usage

```sc
// In ToSource, for each source field: build a nested object only when a mapping goes into it.
$if $attributeCountByHead(Map, $outer) > 0 { /* build $type::new(...) from the mappings whose head is $outer */ }
$else { /* read the flat target field, as today */ }
```

## Definition

A new function `$attributeCountByHead(Attribute, head)`:

```sc
$attributeCountByHead(Map, $outer)   // counts the Map attributes whose source path's head is $outer
```

- The attribute name is an argument. The function has no attribute of its own, so it applies to any attribute whose first
  argument is a dotted path.
- The head is the text before the first dot, computed with `$head`. A path with no dot has its whole text as its head.
- A count of `0` means no attribute of that name goes into that head.

## Behavior

- `$attributeCountByHead(Attribute, head)` counts attributes named `Attribute` whose first argument has the head `head`.
- The existing `$attributeCount` forms keep their meaning and are not changed.
- A path with no dot counts toward a head equal to the whole path, so `@Map("Name", "FullName")` counts for `Name`.

## Alternatives

- Add a `source` keyword to `$attributeCount`. This was the first draft, but it named `Map` inside the engine, which makes a
  mixin feature depend on one attribute. Rejected.
- A new function `$mappedInto(name)` that returns `true` or `false`. A count already composes with `> 0` and `== 0`, so a second
  function adds a name without adding a capability.
- Emit the nested object unconditionally for every class-typed source field. This builds an object the source never had,
  which `mapper-nested-rebuild.md` forbids.

## Impact

- Compiler: one new function in `MixinLogic.cs`. No existing function changes.
- Compatibility: none. It is a new name.
- LSP: none in this proposal.
- Tests: counts by head for a dotted path, a path with no dot counts toward its whole text, a head with no match counts `0`,
  and the attribute name is a parameter.

## Decisions

- The function is generic: the attribute name is an argument, not a fixed name in the engine, so it applies to every attribute.
- The name is `$attributeCountByHead`, a separate function, so `$attributeCount` keeps its existing meaning.

## Open Questions

- None.
