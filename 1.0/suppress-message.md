# Suppress Message Attribute

Status: Draft\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

`@SuppressMessage` names a diagnostic and a reason and suppresses that diagnostic inside the declaration carrying the attribute. It is
the C# form of the local suppression in [diagnostic-suppression](./diagnostic-suppression.md), and it is emitted as
`SuppressMessageAttribute` so that analyzers outside Socordia see the same suppression.

## Motivation

A diagnostic that is correct in general but wrong for one declaration must be silenced there without hiding it
everywhere else.

- A generated function trips an unused-name analyzer that the author cannot change.
- A deliberate pattern, such as an empty catch, is reported on every use of it.
- A C# analyzer reads `SuppressMessageAttribute` from the emitted assembly, so a suppression written in Socordia is lost
  unless it is emitted.

## Example Usage

```sc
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

- `<category>` names the analyzer family, such as `SOC` for Socordia or `CA` for a C# analyzer. It is positional.
- `<id>` is the diagnostic identifier, such as `SOC021` or `CA1811`. It is positional.
- `Justification` is a named argument that says why the suppression is needed. The form matches the C#
  `SuppressMessageAttribute`, which takes only the category and the check id as constructor arguments.

## Behavior

- The suppression applies to diagnostics whose location is inside the declaration carrying the attribute, as stated in
  [diagnostic-suppression](./diagnostic-suppression.md). It does not apply to other declarations.
- The attribute is valid on a type, a function, a field and a property. On any other declaration it is an error.
- The attribute does not change the severity of a diagnostic. `.editorconfig` keeps control of severity.
- A justification that is empty is an error, so a suppression always states its reason.
- The same behavior holds in the build and in the LSP. Both read the attribute from the same declaration.
- The attribute is emitted as `SuppressMessageAttribute` with the category and id as constructor arguments. The
  justification is not written into the metadata yet: Cilica cannot encode named arguments, so the compiler skips the
  attribute when it has a named argument. The suppression itself applies at compile time and in the editor regardless.
- An unknown id is not an error, because a C# analyzer may define it. A suppression that matches no diagnostic is reported
  as unused, when the unused-suppression analyzer is enabled.

## Alternatives

- **The `@Supress("SOC900")` form from diagnostic-suppression.** That form has no category and no justification. This
  proposal keeps the same placement and adds both, and it is emitted so that C# analyzers read it.
- **A project-wide `NoWarn`.** It hides a diagnostic everywhere, which is what the local form avoids.
- **A `#pragma`-style block.** A block suppression is not part of this design, as stated in the existing proposal.

## Impact

- Compatibility: `SuppressMessage` is a new attribute name. The spelling `Supress` in
  [diagnostic-suppression](./diagnostic-suppression.md) is not implemented; this proposal replaces it.
- Compiler: emits `SuppressMessageAttribute` and checks the justification and the attribute target.
- LSP: diagnostics inside a declaration carrying the attribute are filtered, the same way as in the build.
- SDK: no change.
- Tests: a suppression removes only the named diagnostic inside the declaration; a suppression outside the declaration does
  not apply; a different id is not affected; an empty or missing justification does not suppress.

## Open Questions

- How is the justification written into the metadata? Cilica cannot encode named arguments (`CustomAttrib.EncodeNamedArgs`
  throws), so the attribute with `Justification` is not emitted. Either Cilica gets named-argument support, or the
  justification is emitted by another route. This is the open part of the emission.
- Should an unused suppression be a warning by default?
- Should the category be required, or may a bare id be written?
- Does this proposal supersede `diagnostic-suppression.md`, or do the two stay as one feature with the form above?
