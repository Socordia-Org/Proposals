# Mixin Type Reflection and Diagnostics

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin iterate over the members of a type it is not applied to, such as a type argument from another file or a referenced library, and report an error at the attribute that asked for it. Without it, `$fields`, `$properties` and `$members` only repeat over the type the mixin is included in, and a mixin cannot report a problem with the code that uses it.

## Motivation

`mixin Mapper<TSource, TTarget>` has to read the members of `TSource` and `TTarget`. Those types are often declared in another file, or come from a referenced library, so the mixin cannot see them through its own type.

- A mixin that maps `Person` to `PersonDto` needs the fields of both types, and `Person` can be declared in another file.
- A `@Map("Address.Cty", "City")` with a typo silently produces no mapping. The mixin should report the path that does not exist.
- A mixin that requires a member has no way to fail with a message that points at its use.

## Example Usage

```sc
public mixin Copies for class
{
    $fields(of: Person) { let Copy$name: bool; }
}

public class PersonCopy includes Copies
{
    let Extra: i32;
}
```

A mixin reads a member of another type by name, in a condition:

```sc
$if $typeof(Person.Address) == "Address" { let HasAddress: bool; }
```

## Definition

```sc
// Loops over the members of another type, named by a type argument or a name
$fields(of: <Type>) { … }
$properties(of: <Type>) { … }
$members(of: <Type>) { … }
$parameters(of: <Type>) { … }   // constructor parameters

// Tests for a member of another type. Not `$has`, which tests the mixin's own members by kind.
$hasMemberOf(<Type>, <memberName>)

// The type of a member path; also usable where a type is expected
$typeof(<Type>.<member>[.<member>])

// Diagnostics
$error(<text>[, at: <attribute>])
$warning(<text>[, at: <attribute>])
```

## Behavior

- `<Type>` is a short name, a full name or a type argument of the mixin. Without `of:`, the loops keep their meaning:
  the type the mixin is included in.
- Types of all files of the compilation and of the referenced libraries can be named.
- A type of the compilation wins over a referenced type. A name that fits more than one type of the same origin is an
  error, and the full name has to be written.
- An unknown type is an error. Inside an `$attributes` loop, errors about a type or path point at the current attribute,
  otherwise at the reference that applies the mixin.
- `$fields(of:)` and `$properties(of:)` repeat over the fields or properties of the type, inherited ones first. Private
  inherited members are left out.
- `$members(of:)` follows the rule of the included type: inherited constructor parameters, then the own instance fields
  that do not begin with `__`, then the mutable properties.
- `$parameters(of:)` repeats over the parameters of the widest constructor, or of the base type when the type declares
  none.
- `$hasMemberOf(<Type>, name)` is true when the type has a field or property of that name, including inherited ones.
- `$typeof` yields the declared type of the last member of the path. A path that names no member is an error. It is not
  available inside a string.
- A type that is read gets its own mixins applied first, including those of `implement <Type> includes …`. Two types
  that read each other see the members that exist at that point.
- `$error` stops the compilation, `$warning` does not. `at: $attribute` is the current attribute of a loop and
  `at: <name>` the first attribute of that name. Without `at:`, the message points at the applying reference. The same
  text at the same place is reported once.
## Alternatives

- **Keep the loops on the included type and require the types in the same file.** Rejected: a mapper between two
  libraries needs the members of types it does not declare.
- **Two full expansion passes over all mixins.** Rejected: it changes the expansion order of every mixin. A type is
  expanded when it is read instead.
- **Report every ambiguous name as an error.** Rejected: a referenced library could then break a compilation that
  declares a type of the same name.

## Impact

- Compatibility: `$fields`, `$properties`, `$members` and `$parameters` without `of:` keep their meaning.
- Compiler: declared types are indexed by name and module, and read through one reader for both render paths.
- LSP: completion for type and member names in `of:`, `$typeof` and `$hasMemberOf`; hover and go-to-definition for the
  type names.
- SDK: none.
- Tests: `MixinTypeReflectionTests` and `MixinTests` in the compiler, `MixinTypeReferenceTests` in the LSP.
## Open Questions

- Should `$warning` be configurable like other compiler warnings?
