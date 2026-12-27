# MustUse Attribute

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`@MustUse` marks a function whose return value must be used. A call that ignores its result produces a warning. `_ = call()` discards the result on purpose and suppresses the warning.

## Motivation

Some results, such as a normalized string, are useless when ignored. The compiler should point at the call that drops the result.

## Example Usage

```sc
@MustUse
func normalize_name(name: string) -> string {
    return name.Trim();
}

let normalized = normalize_name(input);
_ = normalize_name(input);
```

## Definition

```sc
@MustUse
func <name>(<parameters>) -> <type> { <body> }
```

## Behavior

- A call used as a statement on its own, with its result unused, produces a warning.
- An assignment, passing as an argument and a return count as a use.
- `_ = call()` discards the result on purpose and still evaluates the call.
- `_` stays an ordinary name when it is already bound at that point.
- The attribute is allowed only on callable members and free functions that return a value, not on `none`.
- The attribute is written as .NET metadata and respected across assembly boundaries.
- The warning has a stable ID and can be configured in the build and in the LSP the same way.

## Alternatives

No attribute, and rely on analyzers. Analyzers need to be installed separately, so the check would be missing by default.

## Impact

- Compiler: a warning at expression statements of calls to methods carrying the attribute.
- LSP: the same warning, with the same configuration.
- Tests: an ignored call, an explicit discard, and use as an argument, plus a diagnostic for a call into a referenced Socordia library.

## Open Questions

- Should the warning become an error in a stricter language version?
