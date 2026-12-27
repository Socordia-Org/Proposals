# Pattern Matching

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `match` statement and a `match` expression test a value against patterns: a constant, a type, a property, a tuple, a range or the empty pattern. Both work like the C# `switch` forms, once as a statement and once as an expression. The same patterns can match AST nodes inside macros.

## Motivation

Branching on the kind of a value currently needs chains of `if` statements and casts. Patterns express the same logic with less code, and the compiler can check that every case is handled.

## Example Usage

```sc
let text = match value {
    0 => "zero",
    1..10 => "small",
    _ => "large",
};

match (shape) {
    case Circle(0):
        print("degenerate");
    case Circle(radius) when radius > 10:
        print("large");
    case Circle:
        print("circle");
    default:
        print("other");
}

if (shape is Circle c) {
    print(c.Radius);
}

if (text is empty) {
    print("empty");
}
```

## Definition

```sc
match <expression> { <pattern> [when <condition>] => <expression>, ... }
match (<expression>) { case <pattern> [when <condition>]: <statement> ... default: <statement> ... }
<expression> is <pattern>
match_node(<expression>) { <node-pattern> [when <condition>] => <quotation>, ... }
```

Pattern forms: constant, type, property, tuple, range, `empty` and discard `_`. In typed macros, node patterns use the node types of `AstNode` and their properties.

## Behavior

- A pattern that binds a variable (`is Circle c`) makes the variable available in the true branch and in the matching arm.
- `empty` matches a `string` that is `none` or `""`. It is not exhaustive by itself, so a `match` on a string still needs a catch-all. Using `empty` on any other type is a compiler error.
- The first matching arm is taken.
- The statement form runs the statements of the first matching case, like a C# `switch` statement; the expression form produces the value of the first matching arm, like a C# `switch` expression.
- A `match` must be exhaustive, as a statement and as an expression. A value that no case covers is a compiler error at the `match`, not a warning; see the exhaustiveness section below.
- Matching on AST nodes in macros uses `match_node` with the node types of `AstNode`. A bound node pattern captures the node's source, and `$name` pastes it into the quotation.

## Exhaustiveness

A `match` must be exhaustive, as a statement and as an expression. A value that no case covers is a compiler error at the `match`, not a warning. The message names the missing variants or values.

A `match` over a tagged union must cover every variant. This applies to named variants and to type variants declared with `union Shape(Circle, Square);`. The check uses the variants of the resolved union, including unions from referenced assemblies.

- A variant is covered only when the patterns together match all of its values. A case with `when` or a restrictive payload pattern such as `Circle(0)` does not cover it alone.
- For other types, the cases must cover every value the compiler can enumerate, such as `true` and `false` for `bool` or all members of an `enum`; where the value set cannot be enumerated, an unfiltered catch-all is required.
- An unfiltered catch-all (`default` or `_`, depending on the `match` form) covers all remaining values.
- The LSP proposes the missing cases. A code fix adds individual cases and does not insert a catch-all silently.

## Alternatives

Only `if` with type tests. This is what the language offers now, but it does not check exhaustiveness.

Syntax that differs from C#. The statement and expression forms follow the C# `switch` forms so users familiar with it can read them directly; only the keyword is `match`.

## Impact

- Compatibility: `match` and `is` are new; existing identifiers with these names need checking.
- Compiler: pattern lowering to conditional branches for the statement and expression form, and an exhaustiveness check for every `match`.
- LSP: missing cases are proposed, and bound variables are resolved in the arm.
- Macros: `match_node` uses the pattern forms on AST node types and captures matched nodes as template bindings.
- Tests: complete and incomplete matches in both forms, filtered and restrictive cases, explicit catch-all, exhaustiveness over unions and other types, unions from referenced assemblies, and recompilation after adding a variant.

## Open Questions

- None. The compiler implements the constant, type, property, tuple, range, `empty` and discard patterns in both `match` forms, `when` guards, `is` patterns and `match_node` in macros.
