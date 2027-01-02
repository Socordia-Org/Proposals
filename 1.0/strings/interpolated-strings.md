# Interpolated Strings

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

A string literal can embed values with `$name` or `${expression}`. A literal that contains no interpolation stays a plain string. The compiler lowers an interpolated string the way C# does, to `DefaultInterpolatedStringHandler` or to a custom interpolated string handler of the target parameter.

## Motivation

Building text with `+` is noisy and allocates an intermediate string per operand:

```sc
print("hello " + name + ", you are " + age + " years old");
```

An interpolated string reads like the result, and the handler pattern formats each value directly into a pooled buffer without boxing value types.

## Example Usage

```sc
func greet(msg: string)
{
    print("hello $msg");
}

let sum = "sum: ${a + b}";
let price = "total: ${amount:F2} EUR";
let table = "[${name,10}] [${count,-6:X}]";
let escaped = "costs \$5";
let call = "${Format("x")}";
```

## Definition

```sc
"text $name text"
"text ${expression} text"
"text ${expression,alignment} text"
"text ${expression:format} text"
"text ${expression,alignment:format} text"
```

- `$name` is a hole when `$` is directly followed by a letter or an underscore. The name is the longest run of letters, digits and underscores, so `$a.b` is the hole `$a` followed by the text `.b`. Use `${a.b}` for a member access.
- `${...}` is a hole that holds any expression. It ends at the matching `}`.
- `alignment` is a constant `i32`. A negative value left-aligns, as in C#.
- `format` is the text after the first top-level `:` and is passed to the formatting method unchanged.
- `\$` is a literal dollar sign.
- A `$` that is not followed by a letter, an underscore or `{` is a literal dollar sign, as in `"5$"` and `"$ 5"`.

## Behavior

- A string literal without a hole is an ordinary `string` constant. Every existing string without a `$` keeps its meaning.
- A string with at least one hole is an interpolated string expression. Its type is `string` unless the target asks for a handler.
- The lexer skips a `${...}` hole as a unit while it scans the string, so quotes, braces and nested strings inside the hole do not end the literal: `"a ${f("x")} b"`.
- The expression of a hole is parsed as a normal expression and keeps its own source positions. References, rename, hover, completion, the unused-parameter rule and the debugger therefore see the name inside the hole like any other use.
- The separators in a hole are found at nesting depth zero. `::` and `?:` are not separators, and neither is anything inside parentheses, brackets or braces. A comma that belongs to a generic argument list needs parentheses, as in `${(Pair<a, b>::new())}`.
- Lowering follows C# 10:
  - The compiler creates `System.Runtime.CompilerServices.DefaultInterpolatedStringHandler` with the sum of the literal lengths and the number of holes.
  - Each literal part calls `AppendLiteral`. Each hole calls `AppendFormatted<T>(value)`, `AppendFormatted<T>(value, format)`, `AppendFormatted<T>(value, alignment)` or `AppendFormatted<T>(value, alignment, format)` with the static type of the expression.
  - The result is `ToStringAndClear()`.
- A parameter whose type is marked with `InterpolatedStringHandlerAttribute` receives the handler directly. The compiler passes the literal length and the hole count to the constructor, and the values of the arguments named by `InterpolatedStringHandlerArgumentAttribute` after them. When `AppendLiteral` or `AppendFormatted` returns `bool`, the compiler stops at the first `false` and skips the call when the constructor reports `shouldAppend` as `false`. A handler type is declared with the attribute `@InterpolatedStringHandler` on a struct, which Socordia already emits as the metadata attribute.
- A conversion from an interpolated string to `string`, `object`, `IFormattable` or `FormattableString` follows the C# rules for a string without a handler target.
- An interpolated string with only constant holes is not folded in the first version.
- Diagnostics:
  - A `${` without a closing `}` is an error at the `${`.
  - An empty hole `${}` is an error.
  - An alignment that is not a constant `i32` is an error at the alignment.
  - An expression of type `none` in a hole is an error.

## Alternatives

- **A prefix as in C#, `$"..."`.** This changes no existing string, but it is noisier than the written example. Because only a `$` followed by a name or `{` starts a hole, the plain form breaks very little code.
- **Only `$name`, no expressions.** Simple, but `${a + b}` and calls are the common case.
- **A formatting call, `format("hello {0}", name)`.** Positions are error-prone, and a missing argument is only found at run time.
- **Lowering to `string.Concat` or `string.Format`.** This is easier, but it boxes value types and cannot serve a custom handler.

## Impact

- **Compatibility:** A string that contains `$` followed by a letter, an underscore or `{` changes meaning. These strings need `\$`. The mixin template `"$field="` in `Fixtures/Mixins/library.scs` is not affected: the mixin expander replaces `$field` as text in the expression before it is compiled, so the template keeps working unchanged (the mixin and standard mixin tests pass).
- **Compiler:**
  - Lexer: skip `${...}` holes inside a string literal.
  - Parser: split the literal into text parts and holes, and parse the expressions with their original positions.
  - AST: a new `InterpolatedStringExpression` node.
  - Binder: lower to `DefaultInterpolatedStringHandler`, and to a custom handler through the target parameter.
  - Formatter: keep the literal text of the string unchanged.
- **LSP:**
  - Semantic tokens for the holes and the `$` markers.
  - References, rename and the unused-parameter rule for names inside holes.
  - Completion and hover inside `${...}`.
  - A TextMate rule for `$name` and `${...}` in strings.
- **Tests:**
  - Lexer: nested quotes and braces inside a hole, `\$`, a lone `$`, an unterminated hole.
  - Parser: `$name`, `${a + b}`, alignment, format, `::` inside a hole.
  - Compiler: values of every primitive type, format and alignment, a user type with `ToString`, `IFormattable`, a custom handler with `bool` appends and `InterpolatedStringHandlerArgument`.
  - LSP: the parameter in `"hello $msg"` is reported as used, rename updates the name in the hole.

## Decisions

- **Member access:** `$a.b` is the hole `$a` followed by the text `.b`. A member is read only with `${a.b}`.
- **Braces:** no escape is needed. Only `${` starts a hole, so a single `{` or `}` is text, as it is today.
- **Multiline:** a hole stays on one line. A string still ends at a line break, also inside a hole.
- **Constant folding:** an interpolated string whose holes are all constants, without a format or alignment, is folded at compile time into one string literal. A constant is a literal, or an expression that the compiler folds to a constant, such as `${1 + 2}`. The compiler's own constant folding evaluates the expression, so the hole has the same value it would have at run time. A hole with a format or alignment is not folded, because its text depends on the formatting rules at run time.
- **Raw strings:** not in this proposal. A raw string literal may come in a separate proposal.
- **Handler attribute:** the short form `@InterpolatedStringHandler` on a struct, as every attribute is written. The lowering reads it from the target parameter's type.
