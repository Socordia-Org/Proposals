# Lambdas And Closures

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

A lambda is an anonymous function written as `(parameters) => expression`, bound to a delegate type such as `Func<T>` or `Action`. A `static` prefix forbids capturing variables of the enclosing function.

## Motivation

Callbacks and small transformations are common. Without lambdas, each needs a named function at module level, which spreads the code apart.

## Example Usage

```
let add: Func<i32, i32, i32> = (a: i32, b: i32) => a + b;
let double = static (x: i32) => x * 2;
```

## Definition

```
(<parameters>) => <expression>
static (<parameters>) => <expression>
```

A `(` starts a lambda only when the matching `)` is followed by `=>`. Otherwise it is a group or a tuple. There is no `func` keyword in the lambda syntax.

## Behavior

- Staged delivery:
  1. Expression lambdas without closures. Bound to the expected delegate type. The body becomes a synthetic method, and the delegate is created with `ldftn` and `newobj`. A lambda that captures nothing works like a static method. Without a target type, the lambda is reported at the expression.
  2. Closures. Locals and parameters of the enclosing function that the lambda reads or writes are bound through a closure class, not copied as a snapshot. Two calls see the same binding.
  3. `static` lambdas. A `static` lambda that captures a variable of the enclosing function is a compile-time error at the capturing place, as in C#.
- Block bodies (`() { ... }`) are not part of this proposal.
- Expression trees (see the expression trees proposal) and target-free type inference are not part of this proposal.
- The lambda parser is implemented for the expression form. Binding and code generation are not.

## Alternatives

A `func` keyword in lambdas (`func(x) => x`). This was rejected in favor of the shorter form.

## Impact

- Compatibility: `(` followed by `=>` was a syntax error before, so no valid program changes.
- Compiler: parser, binder, closure lowering, and code generation.
- Requires delegate types (see the delegate types proposal).
- LSP: lambda parameters are inferred from the expected delegate type.
- Tests: a fixture with `Func<...>` and `Action`, a runtime test with a return value and parameters, a negative case without a delegate type, a counter in a lambda that changes an outer variable, and a `static` lambda rejected for captures.

## Open Questions

- Should block bodies follow, and in what form?
