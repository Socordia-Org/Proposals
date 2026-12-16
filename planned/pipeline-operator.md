# Pipeline Operator

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

`|>` passes the value on its left as the first argument of the call on its right. Nested calls become a chain read from left to right.

## Motivation

`g(f(x), y)` reads inside out. The pipeline `x |> f() |> g(y)` lists the steps in the order they happen.

## Example Usage

```
let result = input |> trim() |> parse(10) |> format();
```

## Definition

```
<value> |> <call>
```

`x |> f() |> g(y)` means `g(f(x), y)`.

## Behavior

- The left expression becomes the first argument of the right call.
- The left expression must match the first parameter of the right function. Otherwise a clear diagnostic is reported.
- The operator is lowered before validation, so analyzers and the LSP see the resulting call.
- Hover and definition on the right side of the operator work as for ordinary calls.
- The operator is experimental until the lowering order is settled with analyzers.

## Alternatives

Method chaining only. This does not work for free functions.

## Impact

- Compiler: lexer and parser for `|>`, lowering in the driver before validation.
- LSP: hover and definition on the right side.
- Depends on function references and generics (see the generic functions proposal).
- Tests: a simple chain, a mixed chain with method calls, a type error with a diagnostic, and nesting with parentheses.

## Open Questions

- Should the operator also allow a right side without a call, such as a bare function name?
