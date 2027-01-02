# Expression Trees

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A parameter can receive an expression as a data structure instead of its result, using the .NET types from `System.Linq.Expressions`. The expected type decides whether a lambda becomes an executable delegate or an expression tree.

## Motivation

Query providers such as databases need the structure of a query, not its value. Without expression trees, a lambda can only be run, not inspected.

## Example Usage

```sc
import System;
import System.Linq.Expressions;

func describe(tree: Expression<i32>) -> string {
    return tree.Body.ToString();
}

func example(input: i32) -> string {
    return describe(input + 2);
}

let predicate: Expression<Func<i32, bool>> = (n) => n > 0;
```

## Definition

```sc
Expression<T>                      // short form of Expression<Func<T>>
Expression<Func<T1, ..., R>>
```

## Behavior

- The expected type decides what happens to a lambda. A `Func<i32, bool>` receives an executable delegate, and an `Expression<Func<i32, bool>>` receives an expression tree. This applies to arguments, typed assignments and return values.
- Trees that are already built are passed through unchanged.
- `Expression<i32>` is a short form for `Expression<Func<i32>>`. An ordinary expression at that target type is the body of a parameterless lambda, without `() =>`. The short form applies only to concrete non-delegate types.
- `describe(input + 2)` receives a tree for the addition, not the computed number.
- `describe(next())` does not run `next()` at the call. The tree contains the call.
- Captured variables are bound through the closure, as in C#, not copied as a snapshot.
- The described computation runs only when a receiver interprets the tree or calls `Compile()` and runs the delegate.
- For an expression without a lambda, a normal call that already fits wins (`describe(i32)` before `describe(Expression<i32>)`). `describe(() => input + 2)` selects the tree call explicitly.
- If a lambda is ambiguous between a delegate and a tree overload, a typed variable is required instead of guessing.
- Expression lambdas support literals, parameters, captured variables, operators, conversions, member access, indexing, array literals, calls, object creation and nested lambdas.
- Block lambdas support variables, assignments, `if`, loops, `break`, `continue`, `return` and `throw`.
- Methods and constructors are looked up when the tree is built.
- `await`, `try`, `match`, `raise`, generic method calls and extension method calls are reported at the expression. There is no fallback to immediate evaluation.

## Alternatives

Always build a tree, and compile it when a delegate is expected. This would hide the cost of compilation and break the rule that a `Func` is called directly.

## Impact

- Compatibility: depends on lambdas (see the lambdas proposal).
- Compiler: building the tree from the bound types and the chosen overload.
- LSP: lambda parameters are inferred from the expected delegate type.
- Tests: a tree from Socordia inspected in a C# library and the reverse, parameter and call nodes, mutable captures, no side effects while building, and overload choice. `IQueryable<T>` receives a tree and is not evaluated locally without notice.

## Open Questions

- The short form `Expression<T>` is no longer experimental; it has its own language feature and needs no language version.
