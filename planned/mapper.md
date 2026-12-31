# Mapper Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a `Mapper<TSource, TTarget>` mixin that generates the mapping between two types at compile time, in both directions. Members with the same name are mapped automatically; attributes configure the rest, including nested paths, as MapStruct does for Java.

## Motivation

Domain objects, DTOs and persistence models often hold the same data in different shapes. A `Person` keeps `Address.City`, while its DTO has a flat `City`. Hand-written mapping code is repetitive, silently misses new members and has to be written twice, once per direction.

## Example Usage

```sc
class Person
{
    let Name: string;
    let Address: Address;
    let Born: System.DateTime;
}

class PersonDto
{
    let FullName: string;
    let City: string;
    let Street: string;
    let Birthday: string;
    let Origin: string;
}

@Map(Person.Name, PersonDto.FullName)
@Map(Person.Address.City, PersonDto.City)
@Map(Person.Address.Street, PersonDto.Street)
@Map(Person.Born, PersonDto.Birthday, FormatDate, ParseDate)
@Constant(PersonDto.Origin, "crm")
class PersonMapper includes Mapper<Person, PersonDto>
{
    static func FormatDate(value: System.DateTime) -> string { return value.ToString("yyyy-MM-dd"); }
    static func ParseDate(value: string) -> System.DateTime { return System.DateTime.Parse(value); }
}

let dto = PersonMapper::ToTarget(person);    // flattens: person.Address.City -> dto.City
let back = PersonMapper::ToSource(dto);      // rebuilds: dto.City -> back.Address.City
```

## Definition

```sc
class <mapper> includes Mapper<<TSource>, <TTarget>>(direction: <both | forward | reverse> = both) { ... }

// Generated
static func ToTarget(source: <TSource>) -> <TTarget>
static func ToSource(target: <TTarget>) -> <TSource>

// Configuration, written on the mapper. Each attribute can be repeated.
@Map(<sourcePath>, <targetPath>)
@Map(<sourcePath>, <targetPath>, <toTargetMethod>, <toSourceMethod>)
@Ignore(<targetPath>)
@IgnoreSource(<sourcePath>)
@Constant(<targetPath>, <value>)
@Default(<targetPath>, <value>)
@Uses(<mapperType>)
```

A path is a checked expression: the type name, followed by one or more member names, such as `Person.Address.City`. Source paths start with `TSource`, target paths with `TTarget`. It names members and reads no value.

## Behavior

### Paths

- The compiler binds every segment of a path to a member. A missing or inaccessible member, or a path that starts with the wrong type, is an error.
- The position of the argument decides the side, so paths stay unambiguous when `TSource` and `TTarget` are the same type.
- Renaming a member in the editor also renames it in the paths.
- Conversion methods are written as method names, without quotes, and are checked the same way.

### Matching

- Without configuration, a member maps to the member of the same name on the other side.
- `@Map` replaces the automatic match for both of its paths. It works in both directions: `Address.City` to `City` flattens in `ToTarget` and rebuilds the nested object in `ToSource`.
- All paths into the same nested object fill one instance of it.
- A source path can be mapped to several target paths. `ToSource` is then ambiguous and reports an error unless all but one are excluded with `@IgnoreSource` or `direction` is `forward`.

### Types and conversion

- Assignable types are copied. A conversion that can lose information is an error without a conversion method.
- The conversion methods of `@Map` are static methods of the mapper.
- For a pair of nested types, the generated code calls a mapper named by `@Uses`. Without one, the pair is an error.
- Arrays and lists are mapped element by element with the same rules.

### Values

- `@Constant` sets a target member to a fixed value in `ToTarget`; no source member is read.
- `@Default` is used when the source path yields no value.
- If an object in the middle of a source path is missing, the target member gets its `@Default`, else its default value.

### Construction

- The result is built with a constructor whose parameters match member names. Without one, the parameterless constructor is used and the mutable members are assigned.

### Diagnostics

- A target member without a source, a constant or `@Ignore` is an error. In the reverse direction the same applies to source members and `@IgnoreSource`.
- Unknown paths, missing conversion methods, mismatched signatures and two mappings to the same target are errors at the attribute.
- A method declared in the mapper replaces the generated method of the same signature, as for other mixins.

## Alternatives

- Attributes on the DTO: less to write, but ties the DTO to one source type.
- Paths as strings, as in MapStruct: no new expression form, but typos surface late and renaming a member does not update them.
- An interface with hand-declared methods, as in MapStruct: it needs a generated implementation class, which mixins do not create.
- Runtime reflection, as in many mapping libraries: errors appear only at runtime and cost performance.
- `ObjectAdapter` maps method signatures of a wrapped object. `Mapper` copies data between two types.

## Impact

- Compatibility: opt-in; existing code is unaffected.
- Standard Library: the mixin and the configuration attributes.
- Compiler: the following general features are prerequisites, usable by any mixin and without special cases for `Mapper`:
  - Member loops over a type argument. Today they see only the members of the target type.
  - Compile-time access to the single arguments of an attribute. Today `$arguments` is one comma-separated text.
  - Member paths as compile-time attribute arguments, bound and checked by the compiler. Attributes that carry them are consumed at compile time, because metadata cannot hold a path.
  - Nested object construction along a path.
- LSP: completion, hover, go to definition, rename and diagnostics for paths; the generated code preview shows the mapping.
- Tests: path binding and renaming, automatic matching, flattening and rebuilding, round trips, conversions, nested mappers, collections, missing intermediate objects and every diagnostic.

## Open Questions

- How is a path told apart from a nested type when a type has a nested type and a member of the same name?
- Should several source objects be mapped into one target?
- Should an existing object be updatable, as with `@MappingTarget` in MapStruct?
- Should unmapped members be errors by default, or warnings with an opt-in to errors?
- lsp mitbedenken so dass completion funktioniert einersiets für felder/properties aber auch wenn ein typ einen mapper mixin includiert dass die entsprechenden attribute vorgeschlagen werden
