# Language Versions

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A project selects a language version with `SocordiaLangVersion` or `--lang-version`. `latest` enables all stable features, `experimental` also enables features in progress, and a number enables the features whose minimum version is that number or lower.

## Motivation

Features that are still changing must not break projects that do not opt in, and projects must be able to pin a version.

## Example Usage

```xml
<PropertyGroup>
    <SocordiaLangVersion>latest</SocordiaLangVersion>
</PropertyGroup>
```

## Definition

```text
SocordiaLangVersion = latest | experimental | <number>
```

## Behavior

- Unset or empty means `latest`.
- Unknown values are reported as an error.
- Every feature is declared once in a central table with its minimum version and an experimental flag.
- The language feature stage checks a feature against the selected version and reports the version it needs.

## Alternatives

One version for every project. This makes it impossible to add new features safely.

## Impact

- Compatibility: projects without a setting keep compiling as before.
- Compiler: `LanguageVersion`, `LanguageFeature` and `LanguageFeatureStage`.
- Build: `SocordiaBuildTask` passes the setting through.
- Tests: `AsyncAwaitTests.LanguageVersion_SelectsFeaturesByTier`, `LanguageVersion_RejectsUnknownText` and `InvalidLanguageVersion_IsCompilerError`.

## Open Questions

- A code fix in the LSP that raises the version to the minimum is not yet implemented.
