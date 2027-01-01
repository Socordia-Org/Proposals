# Mixin Type Reflection and Diagnostics

Status: In Progress\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Let a mixin iterate over the members of a type it is not applied to, such as a type argument from another file or a referenced library, and report an error at the attribute that asked for it. Today `$fields`, `$properties` and `$members` only repeat over the type the mixin is included in, and a mixin cannot report a problem with the code that uses it.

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
// Loops over the members of another type, named by a type argument or a path
$fields(of: <Type>) { … }
$properties(of: <Type>) { … }
$members(of: <Type>) { … }
$parameters(of: <Type>, separator: <text>) { … }   // constructor parameters

// Tests for a member of another type. Not `$has`, which already tests the mixin's own members by kind.
$hasMemberOf(<Type>, <memberName>)

// The type of a member path, from the type the mixin is included in or from a type argument
$typeof(<path>)

// Diagnostics
$error(<text>)      // reported at the applying reference; `at:` is not used yet
$warning(<text>)    // reported at the applying reference; `at:` is not used yet
```

## Behavior

- `of:` names a type by its full name or by a type argument of the mixin. Without `of:`, the loops keep their current meaning: the type the mixin is included in. Today `of:` takes a name only; a type argument of the mixin is not resolved yet.
- The type index is shared by all files of the compilation and by the referenced libraries, keyed by full name. A type name that is ambiguous is an error at the attribute.
- `$hasMemberOf(<Type>, name)` is true when the type has a field or property of that name, including inherited ones. The existing `$has(kind, name)` is unchanged. **Implemented.**
- `$typeof(Type.member)` yields the declared type of the last member of the path, read as written, so a dotted name is one argument. A path that names no member is an error at the attribute. **Implemented** in expressions, tested inside `$if` conditions. Use inside a template body is **not yet tested**.
- `$error(text)` reports an error and `$warning(text)` a warning, each with its text. An error stops the compilation; a warning does not. **Implemented.** The message carries the position of the reference that applies the mixin, the same place the other mixin errors point to. Two limits:
  - The `at:` option is **not used**. The message points at the applying reference, not at the attribute of the target that carries the condition.
  - A condition is evaluated more than once, so the same channel and text from the same applying mixin is reported **once**. The repeated evaluation itself is not yet explained; the deduplication only hides its repeats.
- A `$error` or `$warning` whose condition is not reached reports nothing.
- `of:` on `$fields` and `$properties` repeats over another type's members. **Implemented** in the template path; the type is read through the same resolver as `$hasMemberOf`, and the option survives a compiled library.
- `$members(of:)` repeats over the mutable instance fields of another type that do not begin with `__`, then its mutable properties: the rule the included type follows. **Implemented** in the text path. Two limits: inherited constructor parameters of the other type are **not** read, and the template body has no separate `$members` loop case, so only the text path is tested.
- `$parameters(of: Type)` repeats over the parameters of the widest declared constructor of another type, as a constructor loop of the included type does. **Implemented** in the text path. Limits: inherited constructor parameters of the other type are **not** read, referenced types are **not** read (only constructors declared in the compilation), and the template body has no separate `$parameters` loop case, so only the text path is tested.
- Expansion order: member structure of all types is read first, then member bodies are expanded, so a loop over a type that another mixin adds members to sees them. **Not yet implemented**, see Open Questions.

## Alternatives

- **Keep the loops on the included type and require the types in the same file.** Rejected: a mapper between two libraries needs the members of types it does not declare.
- **Two full expansion passes over all mixins at once.** Considered for the ordering requirement, but it changes the expansion order of every mixin. Deferred until a decision is made (see Open Questions).
- **Report errors as compile errors without the attribute.** Rejected: a message has to point to the code that asked for it.

## Impact

- Compatibility: `$fields`, `$properties` and `$members` without `of:` keep their meaning, so existing mixins are unchanged.
- Effects on the compiler: a shared type index is built before member bodies are expanded. The expander reads types from it. Diagnostics use the origin of the attribute.
- Effects on the LSP: hover and go-to-definition for `of:` and `$typeof` should resolve the type like a normal reference.
- Effects on the SDK: none.
- Tests needed: a loop over a type declared in another file; a loop over a referenced library type; an ambiguous name; `$has` with an inherited member; `$typeof` with a missing path; `$error` and `$warning` at an attribute, including one whose condition is not reached.

## Open Questions

- Should the expansion become two passes over all mixins, so a loop sees members that other mixins add? This changes the expansion order of every mixin and needs a decision before it is built.
- Should `$warning` be configurable like other compiler warnings?
- How are ambiguous names resolved across a referenced library and the compilation: error, or the compilation wins?
- Should `at:` point at the attribute of the target that carries the condition, rather than the applying reference? The expander has the position of the reference but not of that attribute.
- Why is a `$if` condition evaluated more than once? The deduplication hides the repeats, but the cause is not found: the instrumentation did not show the callers.
- Should `$parameters(of:)` and `$fields(of:)` read referenced types and inherited members, as `$hasMemberOf` does?
