# Pattern Matching

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `match` statement selects a case to run, and a `match` expression selects a value to return. The `is` operator tests a single pattern and can bind a name in an `if` condition; typed macros use `match_node` to match syntax trees.

## Motivation

Chains of tests and casts make it easy to repeat work or miss a case. Patterns combine tests and bindings, and exhaustive matches make the compiler report a missing case when a type gains a new variant.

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

if (shape is Circle c && c.radius > 0) {
    print(c.radius);
}

func printIfString(hello: obj) {
    if hello is string k {
        print(k);
    }
}

if (text is empty) {
    print("empty");
}
```

## Definition

```sc
match <subject> { <pattern> [when <condition>] => <expression>, ... }
match (<subject>) { case <pattern> [when <condition>]: <body> ... [default: <body>] }
<subject> is <pattern>
if <subject> is <type> <name> { <statements> }
match_node(<subject>) { <node-pattern> [when <condition>] => <quotation>, ... }
```

| Pattern | Example | What it matches |
| --- | --- | --- |
| Constant | `42`, `"hello"`, `none` | The specified value. |
| Type | `Circle`, `string k` | An instance of the type; an optional name receives the matched value. |
| Property | `{ X: 0, Y: y }`, `Point { X: 0 }` | Values whose named members match the nested patterns, optionally restricted to a type. |
| Tuple | `(0, y)` | Tuples whose elements match the nested patterns in order. |
| Positional | `Circle(radius)` | A value whose deconstructed components match the nested patterns in order. |
| Range | `1..10` | Values within the bounds; `..` includes the upper bound. |
| Empty | `empty` | A string that is `none` or `""`. |
| Discard | `_` | Any value, without introducing a name. |

A name used as a nested binding, such as `y` in `(0, y)`, receives the corresponding component.

## Behavior

- `match` evaluates its subject once and considers cases or arms in source order. A `when` guard runs after its pattern matches and can use its bindings. A false guard continues to the next case or arm. The selected statement case runs without falling through; the selected expression arm provides the result.
- A binding in `match` belongs to its own guard and body. A binding introduced by `is` is allowed only in an `if` condition. It is available on the right of `&&` when the preceding test succeeded and in the true branch when the condition guarantees the match. It is not in scope in `else` or after the `if`. An `is` test without bindings can be used as a Boolean expression.
- Parentheses around the `if` condition are optional for `if value is Type name { ... }`. Parenthesize the condition when a type-only test is immediately followed by the branch block (`if (value is Type) { ... }`), to distinguish the block from a typed property pattern.
- `empty` is only valid for `string` and does not match nonempty strings. A positional pattern needs a suitable `Deconstruct` method.
- `match_node` operates on `AstNode` types and their properties at macro expansion time. A bound node captures source that `$name` can splice into the quotation.

### Exhaustiveness

Both runtime `match` forms must cover every possible subject value. The compiler reports a non-exhaustive match as an error and lists missing variants or values when it can enumerate them.

A `match` over a tagged union must cover every variant. This applies to named variants and to type variants declared with `union Shape(Circle, Square);`. The check uses the variants of the resolved union, including unions from referenced assemblies.

- A variant is covered only when the patterns together match all of its values. A case with `when` or a restrictive payload pattern such as `Circle(0)` does not cover it alone.
- For `bool` or an `enum`, listing all known values or members can make a match exhaustive. An unguarded pattern that covers the entire subject type can also suffice, for example a type pattern on a subject of that same sealed class.
- Use `default` in a statement or an unguarded `_` arm in an expression to cover all remaining values. `empty` alone is not exhaustive for `string`.
- For enums, tagged unions and disjunctions, the **Add missing cases** quick fix adds the uncovered members or type variants without replacing existing arms or adding a catch-all. It uses placeholder bodies for the new cases. A guarded arm does not prevent the fix from adding an unguarded case for the same variant.

## Alternatives

- **Use only `if` and casts.** This works for individual tests, but the compiler cannot check the chain as an exhaustive match.
- **Use the C# `switch` keyword for both forms.** Socordia keeps the familiar case, arm and guard syntax, but uses `match` to name the operation.

## Impact

- Compatibility: `match`, `case` and `is` are keywords. `empty` is contextual in a pattern and remains usable as an identifier elsewhere.
- Compiler: lowers patterns to branches, checks binding scopes, and diagnoses non-exhaustive runtime matches.
- LSP: resolves bindings in scope and offers a quick fix for missing cases it can enumerate.
- SDK: no project format or configuration changes are required.
- Tests: cover single evaluation of the subject, guard fallthrough, binding scope, restricted nested patterns, and missing cases for local and referenced types.

## Open Questions

- None for the accepted Socordia 1.0 feature.
