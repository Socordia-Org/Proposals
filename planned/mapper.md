# Mapper Mixin

Status: In Progress\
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

@Map("Name", "FullName")
@Map("Address.City", "City")
@Map("Address.Street", "Street")
@Map("Born", "Birthday", "FormatDate", "ParseDate")
@Constant("Origin", "crm")
class PersonMapper includes Mapper<Person, PersonDto>
{
    static func FormatDate(value: System.DateTime) -> string { return value.ToString("yyyy-MM-dd"); }
    static func ParseDate(value: string) -> System.DateTime { return System.DateTime.Parse(value); }
}

let dto = PersonMapper::ToPersonDto(person);    // flattens: person.Address.City -> dto.City
let back = PersonMapper::ToPerson(dto);      // rebuilds: dto.City -> back.Address.City
```

## Definition

```sc
class <mapper> includes Mapper<<TSource>, <TTarget>>(direction: <both | forward | reverse> = both) { ... }

// Generated
static func To<TTargetName>(source: <TSource>) -> <TTarget>
static func To<TSourceName>(target: <TTarget>) -> <TSource>

// Configuration, written on the mapper. Each attribute can be repeated.
@Map(<sourcePath>, <targetPath>)
@Map(<sourcePath>, <targetPath>, <converterMethod>, <reverseConverterMethod>)
@Ignore(<targetPath>)
@IgnoreSource(<sourcePath>)
@Constant(<targetPath>, <value>)
@Default(<targetPath>, <value>)
@Uses(<mapperType>)
```

A path is a string with a member name or a chain of member names separated by dots, such as `"Address.City"`. Source paths are relative to `TSource`, target paths to `TTarget`. Method names and mapper names are strings as well. All arguments are therefore constants, and the attributes are ordinary attributes.

### Attribute types as requirements

A mixin can require an attribute type on the type it is applied to, as it already requires an interface or another mixin with
`requires`. The requirement names the attribute class, and the mixin checks the attributes of the target before it generates
any member.

```sc
public mixin Mapper<TSource, TTarget>(direction: name = both) for class
    requires MapAttribute
{
    // ...
}
```

- `requires` with an attribute name is satisfied when the target carries at least one attribute of that class. A name of an
  attribute class that the compilation does not know is an error at the `requires` clause.
- The check runs in the same step as the check of the other requirements, so a missing attribute is reported at the type the
  mixin is applied to, in the same form as a missing interface: `Mixin 'Mapper' requires 'MapAttribute', which 'Target'
  does not carry.`
- A requirement on an attribute class is not a check of its arguments. Each argument is checked by the mixin that reads it.
- The generated members of a mixin that requires an attribute are not affected by the requirement; they exist only when the
  requirement is satisfied.

## Behavior

### Method names

- The methods are named after the type they return, without namespace and type arguments: `Mapper<Person, PersonDto>` generates `ToPersonDto` (forward) and `ToPerson` (reverse).
- When both types have the same name, the methods are `ToTarget` and `ToSource`.

### Paths

- The mixin checks every segment of a path at compile time. A missing or inaccessible member is an error at the attribute.
- The position of the argument decides the side, so paths stay unambiguous when `TSource` and `TTarget` are the same type.
- Renaming a member does not change the strings. The next compilation reports the outdated path.
- Conversion methods are checked the same way.

### Matching

- Without configuration, a member maps to the member of the same name on the other side.
- `@Map` replaces the automatic match for both of its paths. It works in both directions: `Address.City` to `City` flattens in the forward method and rebuilds the nested object in the reverse method.
- All paths into the same nested object fill one instance of it.
- A source path can be mapped to several target paths. the reverse method is then ambiguous and reports an error unless all but one are excluded with `@IgnoreSource` or `direction` is `forward`.

### Types and conversion

- Assignable types are copied. A conversion that can lose information is an error without a conversion method.
- The conversion methods of `@Map` are static methods of the mapper.
- For a pair of nested types, the generated code calls a mapper named by `@Uses`. Without one, the pair is an error.
- Arrays and lists are mapped element by element with the same rules.

### Values

- `@Constant` sets a target member to a fixed value in the forward method; no source member is read.
- `@Default` is used when the source path yields no value.
- If an object in the middle of a source path is missing, the target member gets its `@Default`, else its default value.

### Construction

- The result is built with a constructor whose parameters match member names. Without one, the parameterless constructor is used and the mutable members are assigned.

### Diagnostics

- A target member without a source, a constant or `@Ignore` is an error. In the reverse direction the same applies to source members and `@IgnoreSource`.
- Unknown paths, missing conversion methods, mismatched signatures and two mappings to the same target are errors at the attribute.
- A method declared in the mapper replaces the generated method of the same signature, as for other mixins.

## Implementation Status

- The mixin is implemented in `Socordia.Base/Mixins/Mapper.scs` and covered by `MapperMixinTests`.
- It does not use `requires MapAttribute`: a mapper that only matches names needs no attribute.
- Open: completion inside path strings and of the mapper attributes in the editor.

## Alternatives

- Attributes on the DTO: less to write, but ties the DTO to one source type.
- Paths as checked expressions, such as `@Map(Person.Address.City, PersonDto.City)`: renaming would update them, but attribute arguments must be constants. It would need attributes that exist only at compile time and a new kind of argument.
- An interface with hand-declared methods, as in MapStruct: it needs a generated implementation class, which mixins do not create.
- Runtime reflection, as in many mapping libraries: errors appear only at runtime and cost performance.
- `ObjectAdapter` maps method signatures of a wrapped object. `Mapper` copies data between two types.

## Impact

- Compatibility: opt-in; existing code is unaffected.
- Standard Library: the mixin and the configuration attributes.
- Compiler: the following general features are prerequisites, usable by any mixin and without special cases for `Mapper`:
  - Member loops over a type argument. Today they see only the members of the target type.
  - Compile-time access to the single arguments of an attribute. Today `$arguments` is one comma-separated text.
  - Splitting and checking a member path given as a string.
  - Nested object construction along a path.
- LSP: diagnostics for paths; the generated code preview shows the mapping.
- Tests: path checking, automatic matching, flattening and rebuilding, round trips, conversions, nested mappers, collections, missing intermediate objects and every diagnostic.

## Open Questions

- Should the editor offer completion and rename inside path strings later?
- Should several source objects be mapped into one target?
- Should an existing object be updatable, as with `@MappingTarget` in MapStruct?
- Should unmapped members be errors by default, or warnings with an opt-in to errors?
- lsp mitbedenken so dass completion funktioniert einersiets für felder/properties aber auch wenn ein typ einen mapper mixin includiert dass die entsprechenden attribute vorgeschlagen werden
