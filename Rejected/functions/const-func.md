# Compile-Time Functions With Const Func

Status: Rejected\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Decision

Rejected on 2026-12-16. Socordia will not implement compile-time functions with `const func`. The feature is removed from the roadmap. Compile-time conditions in type tags and `#static_assert` have no `const func` support.

## Summary

A `const func` can be evaluated at compile time in contexts that need a compile-time value, such as type tag conditions or `#static_assert`. The same function can still be called at runtime.

## Motivation

Some conditions, like a valid port range, should be checked once at compile time, and the same rule should be reusable in tags and static assertions.

## Example Usage

```sc
const func is_port(value: i32) -> bool {
    return value >= 1 && value <= 65535;
}

tag port(value: i32) where is_port(value);
```

## Definition

```sc
const func <name>(<parameters>) -> <type> { <body> }
```

## Behavior

- In a context that needs a compile-time value, the arguments must be known at compile time.
- Outside such contexts, the function is an ordinary runtime function.
- The first stage supports local bindings, branches, primitive operations and calls to other `const func`s.
- Not allowed: I/O, time or randomness, access to mutable global state, and arbitrary .NET calls during the build.
- Loops and recursion are rejected at first.
- Constant evaluation follows the same rules for types, short-circuit evaluation and overflow as a normal call.
- A call that cannot be evaluated in a constant context is reported. It is never silently evaluated at runtime.
- The first stage covers functions from the same compilation. Across package boundaries, a checkable contract is defined later, without running foreign IL inside the compiler.

## Alternatives

A separate constant expression language. This would duplicate the rules of normal functions.

## Impact

- Compiler: a constant evaluator for the supported subset.
- Tags and `#static_assert` use the same evaluator.
- Tests: the same values at runtime and at compile time, reuse of a condition in type tags and `#static_assert`, and diagnostics for non-constant arguments and forbidden operations.

## Open Questions

- When is a loop allowed in a `const func`?
