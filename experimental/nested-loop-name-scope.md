# Nested Loop Name Scope

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

Inside a member loop, an inner loop can refer to the item of the outer loop through `$outer`. The inner loop does not
overwrite it, so a mixin can read the attributes that belong to one field while it generates code for that field.

## Motivation

The `Mapper` mixin needs, for each target field, the `@Map` attribute whose target path is that field. Today an inner
`$attributes` loop overwrites the outer `$field` and `$name` with the attribute's own values, so the outer field is lost
inside the inner loop. A mixin cannot ask "which attribute names this field".

## Example Usage

```sc
public mixin Labels for class
{
    $fields {
        $attributes(where: $arg0 == $outer) { let Label$outer: string = $arg1|quote; }
    }
}

class Person includes Labels
{
    @Label("Name", "Full name")
    let Name: string;
}
```

`$outer` inside the inner loop is the name of the field of the outer loop, `Name`, so the attribute `@Label("Name", ...)` is
the one that applies.

## Definition

```sc
$fields { ... $attributes(where: <expression using $outer>) { ... } }
```

`$outer` is the name of the item of the enclosing loop. It is available in the `where` clause and the body of an inner loop.

## Behavior

- The inner loop binds its own variables (`$name`, `$attribute`, `$index`, and so on) as before.
- `$outer` is the name of the member of the nearest enclosing field or property loop. Only those loops set it; an attribute
  loop inside them does not. Outside any field or property loop, `$outer` is an error.
- A nested loop of a third level sees the item of its own enclosing loop only. `$outer` is not a stack.
- An inner loop does not change `$outer` for its own body.

## Alternatives

- Reuse `$name` in the inner loop: it is already overwritten by the inner loop, so it cannot hold the outer name.
- Attributes on the mapper that name the target field by string, and a lookup of the field by name: possible, but the lookup
  needs the same scope, and it moves the configuration away from the field.
- A new expression form that compares an attribute argument to the enclosing field directly: narrower, and it does not help
  other loops.

## Impact

- Compatibility: `$outer` is a new variable. Code that does not use it is unchanged. A mixin that already declares a variable
  named `outer` is not affected, because variables are written by the loop only for the names above.
- Compiler: the loop sets `outer` when it starts an inner loop and restores it when the inner loop ends, in the same state the
  logic already uses for variables.
- LSP: completion of `$outer` inside the inner `where` clause is not part of this proposal.
- Tests: an attribute loop inside a field loop that matches one field's attribute, `$outer` in the body, `$outer` outside any
  loop as an error, and a third level of nesting.

## Open Questions

- Should `$outer` also be set by a loop over another member kind, such as `$fields` inside `$properties`?
