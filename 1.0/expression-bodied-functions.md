# Expression-Bodied Functions

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-29

## Summary

A function whose body is a single expression can be written as `=> expression;` instead of a block with a `return`.
This removes the boilerplate of a one-line function and reads the same as the expression it returns.

## Motivation

Many functions are a single expression: a conversion, a lookup, a forwarding call. Today each needs a block and an
explicit `return`, which takes three extra lines for one expression. C# and Kotlin both offer the short form for this
reason.

## Example Usage

```sc
module App;

func increment(x: i32) -> i32 => x + 1;

func greeting(name: string) -> string => $"Hello, {name}";
```

## Definition

```ebnf
<function_declaration> ::= <signature> ( <block> | "=>" <expression> ";" )
```

The `=>` form replaces the block. The signature keeps its return type, and the expression must convert to it.

## Behavior

- The expression is evaluated when the function is called, the same as the `return` of a block body.
- The expression must have the declared return type, or convert to it implicitly. Otherwise it is a type error.
- A `void` function takes an expression that is evaluated for its effect, and its value is discarded.
- The expression body is not a new scope. Names in it resolve the same way as in a block with one `return`.
- A function with an expression body may not contain statements. The form is only for a single expression.

## Alternatives

## Impact

- Compiler: the function declaration parser accepts `=>` before its body, and the body lowering returns the value of the
  expression. No new IR is needed.
- Semantics and LSP: the body is an expression node, so hover, completion and go-to-definition work on it as they do in
  a `return` statement.
- Tests: an expression body that returns a value, a `void` body that performs an effect, a type mismatch error, and a
  body that contains a statement is rejected.

## Open Questions

- Should a `void` function allow an expression body that returns a value, which is then discarded, or only an
  expression with no value? yes
- Should property getters accept the same `=> expression;` form, for example `prop Area: f64 => Width * Height;`? yes
