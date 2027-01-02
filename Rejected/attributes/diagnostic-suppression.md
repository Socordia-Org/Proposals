# Diagnostic Suppression In The Language

Status: Rejected\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Decision

Rejected on 2026-12-27. Superseded by [Suppress Message Attribute](../../1.0/attributes/suppress-message.md), which was implemented
with a category, a justification and the C# attribute name. The `@Supress("SOC900")` form was never implemented and is
not planned.

## Summary

`@Supress("SOC900")` on a declaration suppresses one diagnostic inside that declaration. It does not suppress diagnostics elsewhere, and other IDs are unaffected.

## Motivation

A project-wide `NoWarn` hides a diagnostic everywhere. A local suppression keeps the rest of the project checked.

## Example Usage

```sc
@Supress("SOC900")
func legacy() -> none {
    // code the rule does not apply to
}
```

## Definition

```sc
@Supress("<diagnostic ID>")
<declaration>
```

## Behavior

- The string literal names a diagnostic ID. A `#pragma` form is not used.
- File-level and block-level suppression are not part of this design.
- The IDs are checked, and the suppression applies only to diagnostics inside the declaration carrying the attribute.
- `.editorconfig` severities stay in charge. The suppression removes a diagnostic, it does not change a severity.
- The suppression is applied in the error printing stage and in the LSP diagnostics filter. Build and LSP behave the same.

## Alternatives

`#pragma` comments. These are not part of the attribute system and are harder to check.

## Impact

- Compiler: the existing parser and attribute AST are used. The filter runs before diagnostics are printed.
- LSP: the same filter in `DiagnosticsFilter`.
- Depends on the build-level diagnostic control (see the build diagnostic proposal).
- Tests: the diagnostic disappears inside the declaration, stays visible outside, and other IDs are not affected. The build and the LSP show the same result.

## Open Questions

- Should an unknown ID be an error or a warning?
