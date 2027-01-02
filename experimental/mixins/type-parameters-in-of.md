# Type Parameters in `of:`

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

The `of:` argument of the member loops (`$fields`, `$properties`, `$members`, `$parameters`) and of `$hasMemberOf` accepts
the name of a type parameter of the mixin, such as `TSource`, and reads the members of the type it is bound to. This lets a
mixin generic over two types iterate the members of each of them.

## Motivation

`mixin Mapper<TSource, TTarget>` has to read the members of `TSource` and `TTarget`. A type parameter is not a name of any
type, so without this feature `of: TSource` would not resolve, and the mixin could read the members only of a type it names
literally. A generic mixin cannot do that, because the type is known only when it is
applied.

## Example Usage

```sc
public mixin Copies<TSource> for class
{
    $fields(of: TSource) { let Copy$name: $type; }
}

class Person
{
    let Name: string;
}

class Snapshot includes Copies<Person>
{
}
```

`Snapshot` receives `CopyName: string`.

## Definition

```sc
$fields(of: <TypeParameter | TypeName>) { ... }
$properties(of: <TypeParameter | TypeName>) { ... }
$members(of: <TypeParameter | TypeName>) { ... }
$parameters(of: <TypeParameter | TypeName>) { ... }
$hasMemberOf(<TypeParameter | TypeName>, name)
```

A type parameter is written without quotes, and may appear inside a generic type, such as `List<TSource>` or
`Holder<TSource>`. A type name keeps its current meaning.

## Behavior

- The type parameter is replaced by the type argument of the include before the loop runs. `of: TSource` with the argument
  `Person` reads the members of `Person`.
- Type parameters inside type arguments are replaced too: `of: Holder<TSource>` with the argument `Person` reads the members
  of `Holder<Person>`. The arity of the generic type selects the type, as for any generic name. This holds for declared,
  referenced and generic base types.
- An empty `of:` still means the included type.
- A type parameter with a default takes the default when no argument is given. Without a default, the include is an error.
- The binding is the one of the include in the type the mixin is applied to, not a global name.
- `$hasMemberOf(TSource, "Id")` checks the member of the bound type.

## Alternatives

- Pass the type as a string, `$fields(of: "Person")`, and keep it literal: no generic mixin can use it, because the argument is
  known only at the include.
- Read the members through a generated helper method: it needs a type to call and does not help with the member names that
  the loop generates.

## Impact

- Compatibility: `of:` with a type name keeps its behaviour. Only a name that is a type parameter of the mixin changes meaning,
  and it was an error before.
- Compiler: the type parameter binding is passed to the loop during expansion. Expansion runs before semantic analysis, so the
  binding is the argument text of the include, resolved by the same lookup as a type name.
- LSP: `$hasMemberOf(TSource, "` and `$typeof(TSource.` complete the members of the types that includes bind to the parameter, and of its default and constraints.
- Tests: a generic mixin over a type of another file, over a type of a reference, over two type parameters, a generic type
  with a type parameter inside (`Holder<TSource>`), an unbound type parameter, and `$hasMemberOf` with a type parameter.

## Open Questions

- None.

## Resolved Questions

- `of:` accepts a type expression such as `List<TSource>`: type parameters inside the type arguments are bound as well.
- The include argument does not have to be visible from the including file: it is looked up in the whole compilation and the
  referenced libraries. A name that fits several types has to be written in full.
