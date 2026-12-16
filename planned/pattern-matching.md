# Pattern Matching

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

A `switch` expression and an `is` pattern test a value against patterns: a constant, a type, a property, a tuple or a range. The same patterns can match AST nodes inside macros.

## Motivation

Branching on the kind of a value currently needs chains of `if` statements and casts. Patterns express the same logic with less code, and the compiler can check that every case is handled.

## Example Usage

```
let text = switch value {
    0 => "zero",
    1..10 => "small",
    _ => "large",
};

if (shape is Circle c) {
    print(c.Radius);
}
```

## Definition

```
switch <expression> { <pattern> => <expression>, ... }
<expression> is <pattern>
```

Planned pattern forms: constant, type, property, tuple, range and discard `_`.

## Behavior

- A pattern that binds a variable (`is Circle c`) makes the variable available in the true branch.
- The first matching arm is taken.
- A switch over a union must cover every variant (see the union coverage section below).
- Matching on AST nodes in macros uses the node types of `AstNode`.

## Union Coverage

A switch over a tagged union must cover every variant, whether as an expression or as a statement. This applies to named variants and to type variants declared with `union Shape(Circle, Square);`. The check uses the variants of the resolved union, including unions from referenced assemblies.

- A variant is covered only when the patterns together match all of its values. A case with `when` or a restrictive payload pattern such as `Circle(0)` does not cover it alone.
- An unfiltered catch-all (`default` or `_`) covers all remaining variants.
- A missing variant is a compiler error at the switch, not a warning. The message names every missing variant.
- The LSP proposes the missing cases. A code fix adds individual cases and does not insert a catch-all silently.

## Alternatives

Only `if` with type tests. This is what the language offers now, but it does not check exhaustiveness.

Match syntax that differs from C#. The planned syntax follows C# so users familiar with it can read it directly.

## Impact

- Compatibility: `switch` and `is` are new; existing identifiers with these names need checking.
- Compiler: pattern lowering to conditional branches, and an exhaustiveness check for unions.
- LSP: missing cases are proposed, and bound variables are resolved in the arm.
- Macros: `match_node` depends on this feature.
- Tests: complete and incomplete switches, filtered and restrictive cases, explicit catch-all, unions from referenced assemblies, and recompilation after adding a variant.

## Open Questions

- Which pattern forms come first?
- Should macros match AST nodes through the node types or through a dedicated pattern syntax?
- How are non-exhaustive matches handled over types other than unions? A missing catch-all there is currently undecided.
