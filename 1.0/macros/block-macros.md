# Block Macros

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A macro can take a block as its last argument and use it as the body of a lambda. The library decides when and how often that block runs. The macro only shortens the syntax.

## Motivation

Some calls read better with the body written where it runs, such as a retry. Writing the same code as a lambda works, but the block form is shorter and easier to read.

## Example Usage

```sc
let page = #retry(3, 200<ms>) {
    let response = fetch(url);
    return response.Body;
};
```

This expands to a normal library call:

```sc
let page = retry(3, 200<ms>, () => {
    let response = fetch(url);
    return response.Body;
});
```

## Definition

```sc
#<name>(<arguments>) { <block> }
```

## Behavior

- The block becomes the body of a lambda, with hygienic names.
- `return` leaves the generated lambda, not the surrounding function.
- Arguments such as the retry count are evaluated once.
- The lambda body runs only when the library calls it.
- The macro adds no automatic error propagation and no new binding form.
- For `Result`, ordinary combinators such as `Bind` and `Map` are used.

## Rules For Domain-Specific Languages

- A DSL is built from ordinary library functions and the existing `#macro` syntax.
- When a DSL needs more building blocks, named arguments, normal calls and further macros come first.
- No new global keywords, no reinterpreted `let` or `return` statements, and no DSL-specific parser in the compiler.
- Libraries export macros through the existing mechanism.

## Alternatives

A dedicated block syntax without a macro. This would need a new keyword or a new statement form.

## Impact

- Compiler: block macros in expression position, and lambda blocks.
- LSP: macro highlighting and completion after `#` also apply to imported block macros; the signature help shows the expected block; diagnostics from the expansion point to the macro call.
- Tests: a retry as a library function compared with a thin macro wrapper. The block must not run early, repeated runs must see fresh local bindings, and the wrapper must have the same type and behavior as the written call.

## Open Questions

- Should block macros be allowed only in expression position, or also as statements?
- How is a lambda block with `async` written?
