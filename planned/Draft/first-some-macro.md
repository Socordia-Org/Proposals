# First Some Macro

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`#first_some(a, b, ...)` returns the first `Option<T>` that has a value, evaluating each expression at most once and stopping at the first hit.

## Motivation

Looking a value up in a cache and then in a database is a common chain. Written by hand, it needs temporaries and checks after each step. The macro states the fallback order in one line.

## Example Usage

```sc
let user = #first_some(cache.find(id), database.find(id));
```

## Definition

```sc
#first_some(<expression>, <expression>, ...)
```

## Behavior

- At least one expression is required.
- All expressions must produce the same `Option<T>` type.
- Expressions are evaluated from left to right, each reached expression exactly once.
- The first present option is returned unchanged, and later expressions are not evaluated.
- When no option has a value, the result is an empty `Option<T>`.
- The variant tag decides a hit, not the payload: `Some(0)` and `Some(false)` are hits.
- The macro does not unwrap, does not catch exceptions and needs no manual lambdas at the call site.

## Alternatives

A function taking lazily evaluated arguments. This would need lambdas, which the call site would have to write.

## Impact

- Compatibility: a new macro in `Socordia.Base`, imported by default.
- Compiler: the macro expands to nested conditionals on the option variant.
- Dependencies: the `Option<T>` contract from Phase 29 of the roadmap.
- Tests: a cache hit without a database call, a cache miss with exactly one fallback call, only empty options, and diagnostics for empty argument lists and mismatched argument types.

## Open Questions

- Should the macro accept a single argument, or require at least two?
