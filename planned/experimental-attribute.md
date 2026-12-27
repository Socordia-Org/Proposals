# Experimental Attribute

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

`@Experimental` marks a declaration as not yet stable. A use of it is reported as a warning, and the declaration is emitted
as `ExperimentalAttribute` so that C# code sees the same mark. It is separate from the `experimental` language version,
which selects features for a whole project.

## Motivation

A library author wants to ship an API for trial without promising it. Today nothing in the language says that, so callers
use the API as if it were stable.

- A new collection method may change its signature after the first release.
- A feature that is still being designed should be marked where it is used, not only in the documentation.
- C# code that uses a Socordia library should see the same warning, which only the emitted attribute can carry.

Socordia already has a language version named `experimental`, which enables unfinished features for a project. That choice
is made once for the whole project. The attribute marks one API, in a library, for every caller.

## Example Usage

```sc
@Experimental("The signature may change before 1.0")
public func parse_fast(text: string) -> Document {
    return Document::new(text);
}

func main() {
    let d = parse_fast("x");     // warning: parse_fast is experimental
}
```

## Definition

```sc
@Experimental
@Experimental("<message>")
```

The attribute is written on a type, a function, a field or a property. The message is optional.

## Behavior

- A use of an experimental declaration is reported as a warning at the use. The message, when given, is part of the warning.
- A declaration that is experimental and used inside another experimental declaration is not reported, because the caller is
  experimental as well.
- The warning can be turned off with `.editorconfig` like any other diagnostic, and it is not an error by default.
- The attribute is emitted as `ExperimentalAttribute`. An experimental declaration of a library is reported to a consumer of
  that library in the same way.
- Selecting the `experimental` language version does not change the warning. The two settings are independent.
- An attribute on a declaration that is not a type, function, field or property is an error.

## Alternatives

- **Only the `experimental` language version.** It covers a whole project and cannot mark one API in a library.
- **Documentation only.** It is not seen at the call, and C# consumers do not see it.
- **An error instead of a warning.** Callers that are already built would stop building, which is too strict for a trial API.

## Impact

- Compatibility: `Experimental` is a new attribute name. The `experimental` language version is not affected.
- Compiler: emits `ExperimentalAttribute`, and reports a warning at each use from outside an experimental declaration.
- LSP: a use of an experimental declaration is shown as a warning, and hover shows the message.
- SDK: no change.
- Tests: a use is reported; a use inside another experimental declaration is not; the warning can be turned off; the
  attribute is emitted with its message; the language version does not change the warning.

## Open Questions

- Should an experimental use be a warning or an informational message by default?
- Should a library be able to set a default for all its declarations, for example one attribute on the module?
- Which diagnostic id does the warning use, and should it be a separate id from other warnings?
