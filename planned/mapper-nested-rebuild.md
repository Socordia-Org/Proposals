# Mapper Nested Rebuild

Status: Accepted\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Make the `Mapper` mixin's `ToSource` rebuild a nested source object from flat target fields, so that `@Map("Address.City", "City")`
works in both directions. Today `ToTarget` flattens a nested path, but `ToSource` cannot construct the `Address` it needs.

## Motivation

The mapper spec says `@Map("Address.City", "City")` flattens in `ToTarget` and rebuilds the nested object in `ToSource`. Only
the first half is implemented. A round trip such as `PersonMapper::ToSource(PersonMapper::ToTarget(person))` therefore cannot
restore `Address`, and a DTO with flat fields cannot be turned back into the domain object. Hand-written code is needed for
every nested type, which is what the mapper is meant to avoid.

## Example Usage

```sc
class Person
{
    let Name: string;
    let Address: Address;
}

class PersonDto
{
    let Name: string;
    let City: string;
}

@Map("Name", "Name")
@Map("Address.City", "City")
class PersonMapper includes Mapper<Person, PersonDto>
{
}

let back = PersonMapper::ToSource(dto);   // back.Address is built from dto.City
```

## Definition

No new syntax. For `@Map("Address.City", "City")`, `ToSource` creates the `Address` object and assigns its `City` from
`target.City` before it builds the `Person`. How the `Address` object is created is the open question below.

## Behavior

- A source path of length greater than one rebuilds each intermediate object from the target fields that map into it.
- All paths into the same nested object fill one instance of it, as the mapper spec already states.
- An intermediate object that has no mapped target field is not created; its member is left at its default value.
- The intermediate type needs a constructor or settable members that accept the mapped values; otherwise the mapper reports an error.
- Paths that are mapped in one direction only (`direction: forward`) are not rebuilt.

## Alternatives

- Generate a nested mapper for each intermediate type and call it. This needs `@Uses` and a second mapper per type. It is the
  design the spec names for nested pairs, and it may be the better long-term answer, but it is larger.
- Require the user to write the intermediate object by hand in a converter. This is what exists today and is what the mapper
  should remove.

## Impact

- Compatibility: `ToSource` of existing mappers with nested paths changes from a compile error to generated code. Mappers without
  nested paths are unaffected.
- Compiler: the mixin expansion builds a tree of constructor calls from the flat `@Map` list. Diagnostics must point at the `@Map` attribute.
- LSP: no change in this proposal.
- Tests: round trip of a nested path; two paths into one nested object; a nested object with no mapped field; an intermediate
  type without a usable constructor reports an error; a `direction: forward` mapper with a nested path stays unchanged.

## Decisions

- The intermediate object is built with its constructor, as the top-level object is built by `SELF::new(...)` in the flat
  mapper. Member assignment is not used, so the rebuilt object stays consistent with its constructor.
- The intermediate object is built inline in `ToSource`. A nested mapper through `@Uses` is a later step: it needs the nested
  pair design of the mapper spec, and inline covers the paths that exist today.
- An intermediate object with no mapped target field stays `none`. `ToTarget` already treats a `none` intermediate through
  `@Default`; this proposal does not invent an object the source never had.

## Template Design

The rebuild is a loop over the source's fields. For each source field, the template either rebuilds a nested object or reads
the flat target field:

```sc
return TSource::new($fields(of: TSource, separator: ", ") {
    $if $attributeCountByHead(Map, $outer) > 0
    {
        // a nested object: its type, and its constructor arguments from the mappings whose head is $outer
    }
    $else
    {
        $if $attributeCount($outer) > 0 { $attributes(where: $name == "Map" && $arg0 == $outer) { target.$arg1 } }
        $else { target.$outer }
    }
});
```

- `$attributeCountByHead(Map, $outer) > 0` decides whether a nested object is built. With no mapping into the head the field is
  not rebuilt, and the flat branch applies.
- The nested type is the declared type of the source field. `$typeof` takes its path as written, so it cannot use `$outer`
  directly; how the per-field type is obtained is an open engine question (see below).
- The nested constructor's arguments come from a loop over the mappings whose head is `$outer`, using `$tail($arg0)` as the
  member name. This is the nested group loop already implemented with `distinct:`, `$head` and `$tail`.

## Implementation Status

Done, committed:

- `$attributeCount`, `$attributeCountByHead(Attribute, head)` (generic, no attribute named in the engine). `77ea7388`.
- `distinct:`, `$head`, `$tail` (`mixin-group-by-prefix.md`). `77104ad5`.

Not done:

- The nested rebuild in `ToSource`. No template yet produces `Address::new(...)`. The test
  `Map_ToSourceRebuildsANestedObjectFromFlatFields` was written and then removed, because the template did not produce the
  nested object.

Engine facts found while designing, to verify before building:

- `of:` and `$fields(of: ...)` resolve through the type resolver with type parameters bound. `of: TSource` works, `of: $type` does
  not, since `$type` is not a type name.
- `$typeof(Path.Member)` walks a dotted path through the resolver, but takes the path as written, so a loop variable such as
  `$outer` cannot be used inside it.

## Open Questions

- How the nested type is obtained per source field inside a loop, given that `$typeof` takes a literal path. Options: a
  field-typed loop over the nested type's fields, or a function that returns a field's type for a variable name.
- Whether the nested constructor's arguments are emitted in the nested type's field order. A loop over that type's fields would
  fix the order; a loop over the mappings would not.
- The `none` case: a nested field with no mapping is left at its default value. This follows the decision above and is not yet
  checked against the generated code.
- The `@Uses` design for nested pairs stays open in `mapper.md`.
