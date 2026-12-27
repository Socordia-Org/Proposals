# Multi-Targeting

Status: Draft\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Build projects for multiple target frameworks through `TargetFrameworks`, with correct dispatch for build, pack and test.

## Motivation

Reference assemblies and TFM metadata exist, but `Socordia.OuterBuild.targets` currently handles only `Publish`. Library projects need reliable multi-targeting across all common build targets without duplicating project files.

## Example Usage

```xml
<Project TargetFrameworks="net8.0;net9.0">
</Project>
```

## Definition

```xml
<Project TargetFrameworks="<tfm1>;<tfm2>">
  <OutputPath>$(OutputPath)\$(TargetFramework)\</OutputPath>
</Project>
```

## Behavior

- `TargetFrameworks` expands to one inner build per target framework with isolated intermediate and output paths.
- `Build`, `Pack` and `Test` dispatch to all targets in dependency order and fail the outer build if any target fails.
- A project referencing a multi-targeted library selects the compatible reference assembly and enforces the metadata/IL boundary.
- The existing `Publish` behavior and single-target `TargetFramework` remain unchanged.
- Target-specific properties can be conditioned on `$(TargetFramework)` without affecting other targets.
- Outputs and pack assets identify each target framework unambiguously.

## Alternatives

Require one project per framework or a custom shell script. Native `TargetFrameworks` support matches the existing .NET build model.

## Impact

- SDK/Tooling: `Socordia.OuterBuild.targets`, build-task invocation and pack output.
- Compiler: per-target reference assembly selection and output paths.
- Tests: multi-target build, library reference across the metadata/IL boundary, test dispatch and failure propagation.

## Open Questions

- How should target-specific debug symbols be laid out?
- Which target framework identifiers are supported for pack ahead of runtime availability?
