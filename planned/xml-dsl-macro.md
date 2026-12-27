# XML DSL Macro

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Extend block macros with reusable block input whose nested token groups the macro interprets, and define the tutorial `#xml` macro as its first user.

## Motivation

A block macro currently treats its block as a lambda body, so `#xml` would see ordinary statements instead of element and text groups. Building XML through DOM calls is also verbose and a useful teaching example for library-defined DSL macros.

## Example Usage

```sc
let settings = #xml {
    settings {
        general {
            autoUpdate = true;
            titlePrefix = "Sample - ";
        }
    }
};
```

## Definition

```sc
#<macro-name> {
    <group-name> { <nested-groups> }
    <group-name> = <expression>;
}
```

For `#xml`, the result is a `System.Xml.XmlDocument` with exactly one root element.

## Behavior

- The macro receives nested token groups instead of a lambda block and matches them itself.
- `name { ... }` creates an element with child elements; `name = expression;` creates an element whose `InnerText` is the expression value.
- Expressions are evaluated once at runtime in source order; booleans render as `true`/`false`.
- Multiple roots, invalid block forms, XML attributes, namespaces and mixed content are rejected or left unsupported by this first version.
- XML text is escaped by the DOM, never concatenated as markup.
- No XML-specific compiler rule or global DSL keyword is added.
- The editor highlights `#xml` as a macro and offers normal expression completion after `=`.

## Alternatives

A hard-coded XML statement syntax in the parser, or building XML with ordinary calls. The macro keeps the compiler generic and the syntax teachable.

## Impact

- Compiler: reusable block-input parsing and macro expansion using existing `#macro` support.
- LSP: macro highlighting and expression completion inside block input.
- Tests: fixture for escaping, spaces, value order and invalid roots, plus a Learn example showing the expansion to DOM calls.

## Open Questions

- Should reusable block input preserve whitespace and comments for macro error locations?
- Can other macros apply further patterns to the same group tree?
