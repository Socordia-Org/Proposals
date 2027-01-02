# Pipeline Operator

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`|>` passes the value on its left as the first argument of the call on its right. Nested calls become a chain read from left to right.

## Motivation

`g(f(x), y)` reads inside out. The pipeline `x |> f() |> g(y)` lists the steps in the order they happen.

## Example Usage

```sc
let result = input |> trim() |> parse(10) |> format();
```

## Definition

```sc
<value> |> <call>
```

`x |> f() |> g(y)` means `g(f(x), y)`.

## Behavior

- The left expression becomes the first argument of the right call.
- The left expression must match the first parameter of the right function. Otherwise a clear diagnostic is reported.
- The operator is lowered before validation, so analyzers and the LSP see the resulting call.
- The right side may also be a member or static call: `x |> receiver.Method(y)` becomes `receiver.Method(x, y)` and `x |> Type::Method(y)` becomes `Type::Method(x, y)`.
- Hover and definition on the right side of the operator work as for ordinary calls.
- A pipe whose right side is not a function call is an error, `The right side of '|>' must be a function call`.
- Nested pipes are lowered from the left: `x |> f() |> g(y)` is `g(f(x), y)`, so the left side always reaches the call as a value.
- The formatter lays a pipeline out with each step on a line of its own by default, and the steps after the first sit one level deeper. The option `socordia_pipe_style` (`multiline` or `inline`) changes this. A pipe inside the arguments of a call is not split off its line.

## Alternatives

Method chaining only. This does not work for free functions.

## Impact

- Compiler: the lexer and the parser already read `|>` as a binary operator. The rewrite to a call is `PipeLowerer`, a stage of the lowering pipeline that runs before validation (`Lowerer.Pipeline`). It handles free, member and static calls on the right side.
- Formatter: `|>` is one token and a binary operator. The option `socordia_pipe_style` is read by `EditorFormattingOptions` and applied in `Formatter`.
- LSP: hover and definition on the right side of `|>` resolve the callee like an ordinary call; covered by `PipelineNavigationTests` in `VSCode-Extension/LSP.Tests`.
- Depends on function references and generics (see the generic functions proposal). Not required for calls to named functions, which is what is implemented.
- Tests: `PipelineOperatorTests` covers a chain (the value 70), a nested form with the same result, parenthesized nesting, a mixed chain with a method call (the value 13), and a type error with the call diagnostic. `PipelineNavigationTests` covers hover and definition on a free function and on a method right of `|>`. `DocumentFormattingTests` covers the default layout, `inline`, and a pipe inside brackets.

## Open Questions

- Should the operator also allow a right side without a call, such as a bare function name?
