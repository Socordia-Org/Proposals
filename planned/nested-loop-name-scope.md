# Nested Loop Name Scope

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Inside a member loop, an inner loop over attributes can refer to the name of the outer member. A mixin can then read the
attributes that belong to one field, such as `@Map` on a target field, while it generates code for that field.

## Motivation

The `Mapper` mixin needs, for each target field, the `@Map` attribute whose target path is that field. Today a `$attributes`
loop has a `where` clause that sees only the arguments of its own attribute. The outer field name is not visible, so a
mixin cannot ask "which attribute names this field".

## Example Usage

```sc
public mixin Labels for class
{
    $fields {
        $attributes(where: $arg0 == $name) { let Label$name: string = $arg1|quote; }
    }
}

class Person includes Labels
{
    @Label("Name", "Full name")
    let Name: string;
}
```

`$name` in the `where` clause is the name of the field of the outer loop, `Name`, so the attribute `@Label("Name", ...)` is
the one that applies.

## Definition

```sc
$fields { ... $attributes(where: <expression using $name>) { ... } }
```

The outer loop binds `$name`, `$type` and its other variables for the inner loop, and the inner `where` clause can read them.

## Behavior

- The names of the outer loop are visible in the `where` clause and body of an inner loop.
- The inner loop's own variables, such as `$arg0` and `$index`, shadow an outer variable with the same name.
- An inner loop without an outer loop of the same kind is unchanged.
- An outer variable that is not bound in a loop is an error at the inner loop.

## Alternatives

- Attributes on the mapper that name the target field by string, and a lookup of the field by name: possible, but the lookup
  itself needs the same scope.
- A new expression form that compares an attribute argument to a field name directly: narrower, and it does not help the
  other loops.

## Impact

- Compatibility: a `where` clause that uses a name also bound by an outer loop changes meaning. Such a name was an error or
  an unbound text before, so the change is limited to code that did not work.
- Compiler: the loop variables of the outer loop are kept while the inner loop runs, in the same state the logic already
  uses for variables.
- LSP: completion of outer loop names inside the inner `where` clause is not part of this proposal.
- Tests: an attribute loop inside a field loop that matches one field's attribute, nested loops with shadowing, and an
  unbound outer name.

## Open Questions

- Should the outer name be visible in the body as well as in `where`?
- Should a loop over a different member kind, such as `$fields` inside `$properties`, also bind its names?
