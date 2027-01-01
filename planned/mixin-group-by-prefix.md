# Mixin Group By Path Prefix

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin group the attributes of a class by the first segment of their path, so it can build one nested object per
group. This is needed for `Mapper` to rebuild a nested source object from flat target fields in `ToSource`.

## Motivation

`Mapper` maps `@Map("Address.City", "City")` and `@Map("Address.Street", "Street")` in `ToSource` by assigning each target
field to the source path. For the two paths to share one `Address` object, the mixin must find that both paths start with
`Address`, and build `Address::new(City: ..., Street: ...)` once. The mixin can read attributes (`$attributes`) and paths as
text (`$arg0`), but it cannot split a path into segments or group by a segment. So a nested rebuild cannot be written in
the template today.

## Example Usage

For `@Map("Address.City", "City")` and `@Map("Address.Street", "Street")`, `ToSource` should produce one `Address` built from
both target fields, and then the `Person` built from that `Address`:

```sc
// Intended output of ToSource, described in prose. The template syntax is an open question below.
// One Address is built from target.City and target.Street, and Person takes it as its Address member.
```

## Definition

Two functions that work on a path text, and one loop over the distinct first segments:

```sc
$head(path)        // the first segment: "Address" for "Address.City"
$tail(path)        // the rest after the first segment: "City" for "Address.City", empty when there is none
$groups(attrs)     // the distinct $head of the path argument, in the order they first appear
```

For each group, the mixin emits `H::new(...)` with the inner attributes of that group, where `H` is the type of the field named
by `$head`. A group of one segment is a plain assignment, as today.

## Behavior

- `$head` and `$tail` take a text. A text without a dot has no tail; `$tail` is empty then.
- Groups keep the order of first appearance, so the generated constructor calls are stable.
- A group whose inner paths are all single segments produces the constructor call with those fields.
- A group whose inner path has further segments recurses: a nested group inside the group.
- The type of the group is the declared type of the field named by `$head` on the source type. An unknown name is an error on
  the `@Map` attribute that names it.
- A mapping with an empty tail in one path and a tail in another for the same head is an error, since the head would be both a
  field and an object.

## Alternatives

- Generate a nested mapper for each intermediate type and call it (`@Uses`). This is the design the mapper spec names for
  nested pairs. It reuses mappers but needs a second mapper per type, and it does not remove the need to group paths.
- Write the nested construction in a converter method. This is the workaround today. It keeps the mixin simple, but every
  nested type needs its own hand-written converter, which the mapper is meant to avoid.
- Restrict rebuilds to one level and generate the grouping for that level only, by a fixed number of loops. This is smaller
  but stops at a depth the user cannot choose, and it would need to be removed later.

## Impact

- Compiler: the mixin logic gets two path functions and a group loop. The group loop is the only change to attribute loops.
- Compatibility: no existing template changes meaning. The new functions are new names.
- LSP: none in this proposal.
- Tests: `$head` and `$tail` on a single segment, two and three segments; grouping of two paths into one object; grouping
  order; an unknown head is an error on its `@Map`; the head that is both a field and an object is an error.

## Decisions

- The group loop is an option of the existing attribute loop, `distinct:`, not a new loop kind.
  `$attributes(distinct: $head($arg0))` runs the body once per distinct value of the expression, in order of first
  appearance. The body reads that value as `$group`. This reuses `where:` and `separator:`, and adds no keyword.
- The group's object is built with its constructor (`H::new(...)`), as in `mapper-nested-rebuild.md`. Member assignment is not used.
- The group's members are read with a nested attribute loop, `$attributes(where: $head($arg0) == $group)`. The body needs no
  other way to reach the group's items.

## Open Questions

- None.
