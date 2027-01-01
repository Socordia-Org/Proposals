# Attribute Count by Name

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2027-01-01

## Summary

`$attributeCount` can count the class attributes of one name for one target, so a mixin can tell a `@Ignore`, a
`@Constant` and a `@Map` of a target field apart.

## Motivation

The `Mapper` mixin gives each target field one of several treatments: an `@Ignore` takes the default value, a
`@Constant` a fixed value, a `@Map` a source path, and a field with none of these takes the source field of its name.
Today `$attributeCount(name)` counts only the attributes whose second argument is `name`, whatever the attribute's class.
A mixin cannot ask "is this field ignored", because `$attributes(...)` is a loop and cannot be used as a condition.

## Example Usage

```sc
public mixin Mapper<TSource> for class
{
    implement SELF
    {
        static func ToTarget(source: TSource) -> SELF
        {
            return SELF::new($fields(separator: ", ") {
                $if $attributeCount(Ignore, $name) > 0 { default($type) }
                $else { source.$name }
            });
        }
    }
}
```

## Definition

```sc
$attributeCount(name)                // existing: class attributes whose second argument is `name`
$attributeCount(Attribute, target)   // new: class attributes of the class `Attribute` whose first argument is `target`
```

`Attribute` is the short class name without the `Attribute` suffix, so `Ignore` matches `@Ignore` and `IgnoreAttribute`.
The target is the first argument, the layout of `@Ignore(target)` and `@Constant(target, value)`.

## Behavior

- The two-argument form counts only attributes whose class is named `Attribute` (or `Attribute` + `Attribute`), and whose
  first argument equals `target`.
- The one-argument form keeps its meaning.
- Like `$attributes`, both forms read class-level attributes only.
- The result is an integer, so `$if`, `==` and `>` work on it.

## Alternatives

- A separate function `$attributeNamed(Name, target)`: leaves the existing form alone, but adds a second function with
  nearly the same purpose.
- Let `$attributes(...)` be used as a condition: changes what a loop means, and loops over several items would need a
  rule for truth.

## Open Questions

- Should the one-argument form be deprecated in favour of the two-argument form? Not proposed here.
