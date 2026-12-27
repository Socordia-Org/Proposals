# Experimental Attribute

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

`@Experimental` marks a declaration as not yet stable. A use of it is reported as a warning, and the declaration is emitted as `ExperimentalAttribute` so that C# code sees the same mark. It is separate from the `experimental` language version, which selects features for a whole project.

## Motivation

A library author wants to ship an API for trial without promising it. Today nothing in the language says that, so callers use the API as if it were stable.

- A new collection method may change its signature after the first release.
- A feature that is still being designed should be marked where it is used, not only in the documentation.
- C# code that uses a Socordia library should see the same warning, which only the emitted attribute can carry.

Socordia already has a language version named `experimental`, which enables unfinished features for a project. That choice is made once for the whole project. The attribute marks one API, in a library, for every caller.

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
- A declaration that is experimental and used inside another experimental declaration is not reported, because the caller is experimental as well.
- The warning can be turned off with `.editorconfig` like any other diagnostic, and it is not an error by default.
- The attribute is emitted as `ExperimentalAttribute`. An experimental declaration of a library is reported to a consumer of that library in the same way.
- Selecting the `experimental` language version does not change the warning. The two settings are independent.
- An attribute on a declaration that is not a type, function, field or property is an error.

## Alternatives

- **Only the `experimental` language version.** It covers a whole project and cannot mark one API in a library.
- **Documentation only.** It is not seen at the call, and C# consumers do not see it.
- **An error instead of a warning.** Callers that are already built would stop building, which is too strict for a trial API.

## Impact

- Compatibility: `Experimental` is a new attribute name. The `experimental` language version is not affected.
- Library: `Socordia.Base/Attributes/Experimental.scs` declares `ExperimentalAttribute`. `@Experimental` resolves to it through the attribute suffix rule. Implemented.
- Analyzer: SOC047 (`ExperimentalUseAnalyzer`, warning) reports each use of an experimental declaration across the project, includes the message, and skips uses inside another experimental declaration. Implemented. It is registered in `BuiltIn.All`, so the build runs it too: the compiler's semantic model finds the uses through the binder, so the warning appears in a build as well as in the editor. Implemented.
- LSP: the warning is shown at the use. Tests: `ExperimentalUseTests` (a use is reported, a declaration without the attribute is not).
- Emission: `@Experimental` on a class and on a function in user code is emitted as `ExperimentalAttribute`. Implemented.
- Targets: `ExperimentalAttribute` is declared with `AttributeUsage` for classes, methods, properties and fields. Several targets joined with `|` are read as one flag value. Implemented.
- Remaining:
  - Placement: a local variable with @Experimental is rejected by the parser (Unexpected Expression @), so the proposal's error exists but has a parser message, not the one written in the proposal. Fields and properties are valid targets and are accepted. Open: give the parser error the proposal's wording, or state the parser message here as the accepted one.
  - No test yet that the `experimental` language version leaves the warning unchanged.
  - Hover does not show the message yet.
  - No compiler-side test of SOC047 in the test suite yet (checked manually: one warning at the use, with the message).
- SDK: no change.

## Open Questions

- Decided: the warning is SOC047 and it is a warning by default, so it is not an error. Implemented.
- Decided: a module-level default (one attribute on the module that marks all its declarations) is wanted. Not implemented yet.