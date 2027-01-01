# Mixin Count By Source Head

Status: Accepted\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin count the `@Map` attributes whose source path begins with a given name. This lets `Mapper` decide, for a nested
source field such as `Address`, whether any mapping goes into it, so that `ToSource` can rebuild the nested object only when
there is something to put in it.

## Motivation

`$attributeCount` counts attributes by their target name. A nested rebuild needs the opposite question: for the source field
`Address`, are there mappings whose source path starts with `Address.`? Without that answer the template cannot choose between
building the nested `Address` and leaving it `none`, as `mapper-nested-rebuild.md` requires.

## Example Usage

```sc
// In ToSource, for each source field: build a nested object only when a mapping goes into it.
$if $attributeCount($outer, source) > 0 { /* build $type::new(...) from the mappings whose head is $outer */ }
$else { /* read the flat target field, as today */ }
```

## Definition

A new form of `$attributeCount` with the keyword `source` as its second argument:

```sc
$attributeCount($outer, source)   // counts the Map attributes whose source path's head is $outer
```

- The count uses the same layout as `$attributeCount(name)`: the first argument of `@Map` is the source path.
- The head is the text before the first dot, computed with `$head`. A path with no dot has its whole text as its head.
- A count of `0` means no mapping goes into that name.

## Behavior

- `$attributeCount(name, source)` counts `Map` attributes whose first argument has the head `name`.
- The `source` keyword is the only way to select this form; `$attributeCount(name)` and `$attributeCount(Attribute, target)`
  keep their meaning.
- A source path with no dot counts toward a head equal to the whole path, so `@Map("Name", "FullName")` counts for `Name`.

## Alternatives

- A new function `$mappedInto(name)` that returns `true` or `false`. It reads well, but a count already composes with `> 0`
  and `== 0` in the conditions the mapper uses, so a second function adds a name without adding a capability.
- Emit the nested object unconditionally for every class-typed source field. This builds an object the source never had,
  which `mapper-nested-rebuild.md` forbids.

## Impact

- Compiler: one more case in `AttributeCount` in `MixinLogic.cs`. The existing two argument forms are unchanged.
- Compatibility: `$attributeCount` with one or two arguments keeps its current meaning. Only the new `source` keyword is added.
- LSP: none in this proposal.
- Tests: counts mappings by source head, a dotted path counts toward its head, a path with no dot counts toward its whole text,
  a head with no mapping counts `0`, and the existing forms are unchanged.

## Decisions

- The form is `$attributeCount(name, source)`, chosen over a new function, so the mapper's conditions stay uniform.

## Open Questions

- None.
