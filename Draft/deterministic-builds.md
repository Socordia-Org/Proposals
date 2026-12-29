# Deterministic Builds

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Produce byte-for-byte reproducible assemblies by deriving module identity and timestamps from compiler inputs.

## Motivation

`Cilica.ModuleDef.Save` writes a new MVID and current timestamp, so identical sources build to different binaries. Reproducible builds are needed for caching, release verification and meaningful binary diffs.

## Example Usage

```xml
<PropertyGroup>
  <Deterministic>true</Deterministic>
</PropertyGroup>
```

## Definition

```xml
<PropertyGroup>
  <Deterministic>true</Deterministic>
  <PathMap><source-root>=/<mapped-root></PathMap>
</PropertyGroup>
```

## Behavior

- In deterministic mode, MVID and PE timestamp are derived from normalized source paths, compilation options and input content.
- Source paths in debug information and diagnostics use the configured path mapping.
- Input ordering, temporary file names and wall-clock time do not influence emitted bytes.
- Identical inputs produce identical binaries across runs, directories and build machines with the same toolchain.
- Non-deterministic builds remain the default only until compatibility is verified, or follow the existing project setting.
- The compiler reports a clear error if the backend cannot honor deterministic output.

## Alternatives

Post-process PE files after compilation to replace MVID and timestamp. Native backend support is cleaner and avoids rewriting signatures.

## Impact

- Compiler/backend: deterministic write options in Cilica or a documented post-processing path.
- SDK: `Deterministic` and path-map properties flow into compile inputs.
- Tests: build twice in different directories and compare bytes; check MVID, timestamp and debug path mapping.

## Open Questions

- Should deterministic builds become the default in a future language version?
- How should generated source paths be normalized?
