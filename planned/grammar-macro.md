# Grammar Macro

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Provide an opt-in `#grammar` macro that expands a small rule language into calls of a typed parser-combinator library.

## Motivation

Small text parsers are repetitive to write with combinators directly. A grammar block is easier to read and still expands to ordinary library code that can be used without the macro.

## Example Usage

```sc
import Socordia.Base.Macros.Dsl;

let sum_parser = #grammar {
    start(sum);
    sum = separated(digits(), "+");
};
let parsed = sum_parser.Parse("12+34+5");
```

## Definition

```sc
#grammar {
    start(<rule-name>);
    <rule-name> = <parser-combinator>;
}
```

## Behavior

- Literals, `digits`, sequences, ordered alternatives, optional parts and repetitions including `separated` are ordinary parser combinators.
- An alternative commits to its first successful branch; `Parse` requires complete input and does not skip whitespace implicitly.
- Rules may reference each other forward and recursively after consuming input.
- The macro validates the rule graph, then expands to typed parser library calls without executing the grammar at compile time.
- Missing start rules, duplicate or unknown rules, left recursion and repetitions that can succeed without consuming input are compile-time diagnostics.
- Invalid input text is a runtime parse error at the furthest reached position.

## Alternatives

A compiler grammar syntax or a standalone parser generator. The macro uses the existing macro system and keeps the generated contract as normal library types.

## Impact

- Standard Library: parser combinator library and `#grammar` macro pattern in `Socordia.Base.Macros.Dsl`.
- Compiler: no grammar-specific syntax rules.
- LSP: combinator and visible rule completion inside the block.
- Tests: forward references, recursive rules, alternatives, incomplete input and rule-graph errors.

## Open Questions

- How much of the parser combinator library should be public without the macro?
- Should parse errors expose a structured expected-token list?
