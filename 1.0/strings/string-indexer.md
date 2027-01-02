# String Indexer

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow indexing a `string` with `s[index]` using the same indexing rules as other indexed sequences.

## Motivation

`s[0]` currently reports that indexing requires an array or a type with an indexer, while `s.get_Chars(0)` works. Strings should be indexable without exposing that workaround in normal code.

## Example Usage

```sc
let text = "abc";
let first: char = text[0];
```

## Definition

```sc
<string-expression>[<index>]
```

## Behavior

- The index must have an integer type and is checked against the string length at runtime.
- The result is the `.NET` `char` at that UTF-16 code unit position.
- Out-of-range access reports the same bounds error style as array indexing.
- Index-from-end and range access work when those proposals are enabled for strings.
- Strings remain immutable; the indexer is read-only.
- No string-specific compiler rule is added where an existing indexer contract can express the behavior.

## Alternatives

Keep requiring `get_Chars` or add a library extension accessor. Native indexing matches arrays and removes a bootstrap blocker.

## Impact

- Compiler: bind string index access to the runtime string indexer or intrinsic.
- LSP: completion, hover and bounds-independent diagnostics.
- Tests: ASCII/Unicode strings, empty string, bounds errors, index-from-end and range interaction.

## Open Questions

- Should the result type be `char` or a dedicated string element alias?
- How does indexing interact with future string slicing types?
