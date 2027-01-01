# Attribute Match Check

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

A mixin can ask whether an attribute loop found at least one matching attribute. With this, a member loop can emit a
fallback for a member that has no matching attribute, or report an error for it.

## Motivation

The `Mapper` mixin maps each target field through its `@Map` attribute. A field without `@Map` takes the source field of
its own name. The mixin needs to know, per field, whether the `@Map` exists. Today an attribute loop that finds nothing
emits nothing, so the separator of the surrounding `$fields(separator: ", ")` stays and the generated constructor call is
invalid. A mixin cannot choose a fallback per field.

## Example Usage

```sc
public mixin Labels for class
{
    $fields {
        $if $attributeCount($outer) == 0 { let Label$outer: string = ""; }
        $else { $attributes(where: $arg1 == $outer) { let Label$outer: string = $arg0|quote; } }
    }
}
```

## Definition

```sc
$attributeCount(name)
```

`$attributeCount(name)` is a number: how many attributes of the current class (`$attributes`) have `name` as their second
argument. For a `@Map(source, target)` attribute the second argument is the target field, so `$attributeCount($outer)`
in a field loop asks whether that field has a mapping.

## Behavior

- Like `$attributes`, it reads the class-level attributes only. Field attributes are not counted.
- The argument is a string, compared with the second argument of each attribute, the same comparison as
  `$attributes(where: $arg1 == name)`.
- The result is an integer, so `$if`, `==`, and `>` work on it without new operators.
- Outside a field or property loop, `$attributeCount(name)` still works, since it takes the name explicitly.

## Alternatives

- A boolean `$hasAttribute(where:)`: simpler to read, but a count also answers "more than one", which a mapper may need
  to report as a duplicate mapping later.
- Emit an error from the attribute loop when nothing matches (`$error` in an `$else` of the loop): needs a new loop form,
  so it is less general.
- Drop the separator when nothing matches: cannot be done per field, since the separator belongs to the enclosing loop.

## Open Questions

- Should the attribute loop offer an `$else` block that runs when no attribute matches? This would avoid the count, but
  it adds syntax.
