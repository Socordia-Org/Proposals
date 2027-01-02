# Unsafe Accessors

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-30

## Summary

Socordia supports `@UnsafeAccessor` completely, so that an `extern` function can call a non-public constructor or method,
or reach a non-public field of another type, as in C#. Every use that cannot work at run time is a compile error.

## Motivation

A library sometimes offers no public way to do something that is needed. The Socordia compiler has such a case itself:
the Cilica release it uses has no public way to create a `PropertyDef`, so the compiler reaches the internal constructor
with `[UnsafeAccessor]` in C#. The same code must be possible in Socordia.

Parts of it already work, because the runtime implements an `extern` function that carries the attribute. Checked with
the current compiler:

| Case | Today |
| --- | --- |
| Internal constructor | Works |
| Private method with the same name as the function | Works |
| Static method, with `default` for the unused first argument | Works |
| `Name = "..."` for a member with another name | Compiles, the attribute is dropped, `BadImageFormatException` at run time |
| Field or static field | Cannot be written, because a function cannot return a reference |
| `extern` function without any implementation | Compiles, `BadImageFormatException` at run time |

## Example Usage

```sc
import System.Runtime.CompilerServices;

@UnsafeAccessor(UnsafeAccessorKind::Constructor)
extern func new_box(value: i32) -> Box;

@UnsafeAccessor(UnsafeAccessorKind::Method, Name = "Twice")
extern func twice(box: Box) -> i32;

@UnsafeAccessor(UnsafeAccessorKind::Field, Name = "value")
extern func value_of(box: Box) -> &i32;

func main() {
    let box = new_box(21);
    let doubled = twice(box);    // 42
    value_of(box) = 5;
}
```

## Definition

```sc
@UnsafeAccessor(UnsafeAccessorKind::<Kind>, Name = "<member>")
extern func <name>(<target>: <Type>, <parameters>) -> <Result>;
```

| Kind | First parameter | Other parameters | Result |
| --- | --- | --- | --- |
| `Constructor` | none | the constructor parameters | the constructed type |
| `Method` | the instance | the method parameters | the method result |
| `StaticMethod` | the type, value unused | the method parameters | the method result |
| `Field` | the instance | none | `&<field type>` |
| `StaticField` | the type, value unused | none | `&<field type>` |

Without `Name`, the function name is the member name.

## Behavior

- The function is a free function or a `static` function of a class or struct. It has no body.
- The compiler writes the attribute with its named arguments and emits no IL. The runtime provides the implementation.
- The call bypasses the access check of the runtime. It does not report SOC039, because the source names the accessor
  and not the member.
- A struct instance is passed by reference, so that a write reaches the original value.
- A `-> &<Type>` result can be read and assigned. It is only needed for `Field` and `StaticField` here.
- Errors:
  - an `extern` function without an implementation, that is without `@UnsafeAccessor` or another supported attribute;
  - `@UnsafeAccessor` on a function that is not `extern`, not static, or has a body;
  - a parameter list or result that does not fit the kind, for example `Constructor` without a result;
  - a named argument that cannot be written to the metadata.
- When the target is known from the references, a missing or ambiguous member is a warning at compile time. At run time
  it stays a `MissingMethodException` or `MissingFieldException`.

## Alternatives

- **Reflection.** Works today, but boxes the arguments, is slow, and checks nothing at compile time.
- **A keyword of its own, such as `accessor func`.** Rejected: the attribute is the .NET contract and C# developers know it.
- **`InternalsVisibleTo`.** Needs a change to the target library and does not reach private members.
- **Asking the library for a public API.** The better solution where it is possible, but it takes a release of the library.

## Impact

- Compatibility: code that declares an `extern` function without an implementation now fails to compile. Such a function
  cannot be called today.
- Compiler:
  - Write named attribute arguments. This is described in [properties.md](../../1.0/members/properties.md) and needs a Cilica release
    with [PR #22](https://github.com/hez2010/Cilica/pull/22).
  - Parse and emit a by-reference result type.
  - Validate `extern` functions and the accessor signatures.
- LSP: completion and hover for the by-reference result, and the new diagnostics.
- SDK: no change.
- Tests needed: one runtime test per kind, against a C# library with non-public members; a struct target; each error.

## Open Questions

- Should `&<Type>` results be allowed for every function, or only for `extern` accessors? A general feature needs rules
  for the lifetime of the reference.
- Should generic targets be supported from the start? They were not checked.
- Does the use need an explicit opt-in, such as a warning that a project has to turn off?
- `null` is not a Socordia expression, so a static accessor is called with `default`. Is that acceptable, or should the
  unused first parameter be filled by the compiler?
