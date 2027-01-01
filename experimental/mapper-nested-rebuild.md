# Mapper Nested Rebuild

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Make the `Mapper` mixin's the reverse method rebuild a nested source object from flat target fields, so that `@Map("Address.City", "City")`
works in both directions. Today the forward method flattens a nested path, but the reverse method cannot construct the `Address` it needs.

## Motivation

The mapper spec says `@Map("Address.City", "City")` flattens in the forward method and rebuilds the nested object in the reverse method. Only
the first half is implemented. A round trip such as `PersonMapper::ToPerson(PersonMapper::ToPersonDto(person))` therefore cannot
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

let back = PersonMapper::ToPerson(dto);   // back.Address is built from dto.City
```

## Definition

No new syntax. For `@Map("Address.City", "City")`, the reverse method creates the `Address` object and assigns its `City` from
`target.City` before it builds the `Person`. How the `Address` object is created is the open question below.

## Behavior

- A source path of length greater than one rebuilds each intermediate object from the target fields that map into it.
- All paths into the same nested object fill one instance of it, as the mapper spec already states.
- An intermediate object with no explicit mapping is matched by name like any other member; without a source it has to be excluded with `@IgnoreSource`, as `../planned/mapper.md` requires.
- The intermediate type needs a constructor or settable members that accept the mapped values; otherwise the mapper reports an error.
- Paths that are mapped in one direction only (`direction: forward`) are not rebuilt.

## Alternatives

- Generate a nested mapper for each intermediate type and call it. This needs `@Uses` and a second mapper per type. It is the
  design the spec names for nested pairs, and it may be the better long-term answer, but it is larger.
- Require the user to write the intermediate object by hand in a converter. This is what exists today and is what the mapper
  should remove.

## Impact

- Compatibility: the reverse method of existing mappers with nested paths changes from a compile error to generated code. Mappers without
  nested paths are unaffected.
- Compiler: the mixin expansion builds a tree of constructor calls from the flat `@Map` list. Diagnostics must point at the `@Map` attribute.
- LSP: no change in this proposal.
- Tests: round trip of a nested path; two paths into one nested object; a nested object with no mapped field; an intermediate
  type without a usable constructor reports an error; a `direction: forward` mapper with a nested path stays unchanged.

## Decisions

- The intermediate object is built with its constructor, as the top-level object is built by `SELF::new(...)` in the flat
  mapper. Member assignment is not used, so the rebuilt object stays consistent with its constructor.
- The intermediate object is built inline in the reverse method. A nested mapper through `@Uses` is a later step: it needs the nested
  pair design of the mapper spec, and inline covers the paths that exist today.
- A `none` intermediate object yields the `@Default` of the target member, else its default value.

## Implementation

Implemented in `Socordia.Base/Mixins/Mapper.scs` with the features of `mixin-recursive-templates.md`. The nested object is built recursively over its
constructor, so the values follow the constructor's order whatever order the `@Map` attributes are written in. Paths of any depth work.
