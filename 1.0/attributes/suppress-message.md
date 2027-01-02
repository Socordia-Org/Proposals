# Suppress Message Attribute

Status: Implemented\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

`@SuppressMessage` names a diagnostic and a reason and suppresses that diagnostic inside the declaration carrying the
attribute. It is the local suppression from [diagnostic-suppression](../../Rejected/attributes/diagnostic-suppression.md) in the C#
form, and it replaces that proposal.

## Motivation

A diagnostic that is correct in general but wrong for one declaration must be silenced there without hiding it
everywhere else.

- A generated function trips an unused-name analyzer that the author cannot change.
- A deliberate pattern, such as an empty catch, is reported on every use of it.
- A C# analyzer reads `SuppressMessageAttribute` from the emitted assembly, so a suppression written in Socordia is lost
  unless it is emitted.

## Example Usage

```sc
import System.Diagnostics.CodeAnalysis;

@SuppressMessage("SOC", "SOC021", Justification = "Base member is implemented by the generated code")
public class Generated : Base
{
}

@SuppressMessage("CA", "CA1811", Justification = "Used by reflection")
func helper() -> i32 {
    return 1;
}
```

## Definition

```sc
@SuppressMessage("<category>", "<id>", Justification = "<justification>")
```

- `<category>` names the analyzer family, such as `SOC` for Socordia or `CA` for a C# analyzer. It is positional and
  informational; the suppression matches on `<id>`, not on the category.
- `<id>` is the diagnostic identifier, such as `SOC021` or `CA1811`. It is positional.
- `Justification` is a named argument that says why the suppression is needed. The form matches the C#
  `SuppressMessageAttribute`, which takes only the category and the check id as constructor arguments.
- The attribute resolves to `System.Diagnostics.CodeAnalysis.SuppressMessageAttribute`, so the document imports
  `System.Diagnostics.CodeAnalysis`.

## Behavior

- A finding is matched against the innermost declaration around its location, and only a `@SuppressMessage` on that
  declaration suppresses it. A suppression on an outer declaration does not reach a finding inside a nested declaration.
- The id is compared exactly. A different id is not affected, and an unknown id is not an error, because a C# analyzer may
  define it.
- A missing or empty justification does not suppress. This is not a compile error; the attribute is simply ineffective.
- The attribute does not change the severity of a diagnostic. `.editorconfig` keeps control of severity.
- The same behavior holds in the build and in the LSP. Both call the same `SuppressionFilter` from `AnalyzerRunner` and
  `AnalysisRunner`.
- The attribute target is not validated: the attribute is accepted on every declaration that can carry an attribute.
- The compiler emits `SuppressMessageAttribute` with the category and id as constructor arguments, but only when the
  attribute has no named argument. Cilica cannot encode named arguments yet (`CustomAttrib.EncodeNamedArgs` is not
  implemented), so an attribute with `Justification` is skipped during emission. Since a suppression only takes effect
  with a justification, a working suppression is currently not visible in the metadata for C# analyzers.
- An unused suppression is not reported yet.

## Alternatives

- **The `@Supress("SOC900")` form from diagnostic-suppression.** That form has no category and no justification. This
  proposal keeps the same placement and adds both, and it is emitted so that C# analyzers read it.
- **A project-wide `NoWarn`.** It hides a diagnostic everywhere, which is what the local form avoids.
- **A `#pragma`-style block.** A block suppression is not part of this design, as stated in the existing proposal.

## Impact

- Compatibility: `SuppressMessage` is a new attribute name. The spelling `Supress` in
  [diagnostic-suppression](../../Rejected/attributes/diagnostic-suppression.md) was never implemented; this proposal replaces it.
- Compiler: analyzer findings inside a declaration carrying the attribute are filtered before they are printed. The
  attribute is emitted when it has no named argument.
- LSP: diagnostics inside a declaration carrying the attribute are filtered the same way as in the build. The
  `SuppressMessageCodeFix` writes the attribute above the declaration for every built-in diagnostic.
- SDK: no change.
- Docs: `learn/src/diagnostics.md`, `learn/src/extended/attributes.md` and `Socordia/docs/implemented.md`.
- Tests: `SuppressMessageTests` covers matching id, findings outside the declaration, other ids, empty and missing
  justification, and the `AnalyzerRunner` path. `SuppressMessageCodeFixTests` covers the LSP fix.

## Open Questions

- How is the justification written into the metadata? Cilica cannot encode named arguments
  (`CustomAttrib.EncodeNamedArgs` is not implemented), so an attribute with `Justification` is not emitted at all. Either
  Cilica gets named-argument support, or the justification is emitted by another route.
- Should an unused suppression be reported, and if so as a warning by default?
- Should an empty or missing justification be a compile error instead of merely ineffective?
- Should the attribute target be validated (only type, function, field, property) and an error raised on other
  declarations?
- Should the compiler count `import System.Diagnostics.CodeAnalysis;` as used once `@SuppressMessage` resolves? The
  unused-import rule currently reports `SOC003` for that import.