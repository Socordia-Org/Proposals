# Parameter Destructuring

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-29

## Summary

A function parameter can be a pattern of names instead of a single name, so the parts of a tuple or a deconstructable
value are bound in the signature. It is the parameter form of the `let (x, y) = ...` statement.

## Motivation

A function that takes a pair or a point has to unpack it in its first line. The binding is the same work as the
signature says, but it is written out in the body, and the function reads as if it takes one value. Binding the parts in
the signature shows what the function uses and removes the unpacking line.

## Example Usage

```sc
module App;

func distance((x1, y1): (f64, f64), (x2, y2): (f64, f64)) -> f64
{
    let dx = x2 - x1;
    let dy = y2 - y1;
    return System.Math::Sqrt(dx * dx + dy * dy);
}

func length((x, y): Point) -> f64
{
    return System.Math::Sqrt(x * x + y * y);
}
```

`Point` is a type with a `Deconstruct` method, as in the implemented `let (x, y) = point;` form.

## Definition

```ebnf
<parameter> ::= <name> ":" <type>
             | "(" <name> ("," <name>)* ")" ":" <type>
```

The parenthesized form is allowed only where the type is a tuple or a type with a `Deconstruct` method, and it binds the
names in declaration order.

## Behavior

- A tuple type binds each name to the element at the same position.
- A type with a `Deconstruct` method binds the names to its `out` parameters, in declaration order, the same as the
  `let (x, y)` statement.
- Too many names for the tuple's elements or for the `Deconstruct` method is an error at the declaration.
- A name bound by a parameter pattern is an ordinary parameter: it can be read, and it cannot be assigned unless the
  pattern is declared `mut`.
- A value that is not a tuple and has no `Deconstruct` method is an error.
- Overload resolution uses the full parameter type, so `((x, y): Point)` and `(p: Point)` are the same signature.

## Alternatives

- **Unpack in the body only.** Rejected: it keeps the repeated unpacking line that this proposal removes.
- **Named tuple parameters `(x: i32, y: i32)`.** Rejected for this proposal: it names the tuple elements, a different
  feature with its own proposal in `planned/named-tuple-elements.md`.

## Impact

- Compiler: the parameter parser accepts a parenthesized name list, and the function lowering binds each name from the
  caller's argument, the same as the `let` deconstruction does.
- Overloads: the parameter type stays the one signature, so existing overloads keep working.
- LSP: each bound name needs hover and go-to-definition to point at its position in the parameter list.
- Tests: a tuple parameter, a `Deconstruct` parameter, a count mismatch error, and a `mut` pattern name that can be
  assigned.

## Open Questions

- Should a parameter pattern allow nesting, such as `((x, y), z): ((i32, i32), i32)`, or only one level? nesting allowed
- Should the pattern be allowed on `out` and `params` parameters, or only on plain ones? only on plain parameters
