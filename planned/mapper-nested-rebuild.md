# Mapper Nested Rebuild

Status: Draft\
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

## Open Questions

- Should the intermediate object be built with a constructor call (`Address::new(City: ...)`), or with a parameterless constructor and
  member assignments? The spec names both; one must be chosen for the generated code.
- Should a nested target object be built by a nested mapper named through `@Uses`, instead of inline in `ToSource`? Inline is
  smaller; `@Uses` reuses mappers for the same type in several places.
- If a source intermediate object is `none` in the round trip, should `ToSource` produce `none` for it or an object with default
  members? The spec's `@Default` works on the target side and does not answer this.
