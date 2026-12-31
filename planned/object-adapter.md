# ObjectAdapter Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Generate an Adapter from explicit member mappings between source and target contracts.

## Motivation

An existing reader should satisfy a new interface without changes to the source type.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class LegacyReaderAdapter includes ObjectAdapter<TSource, TTarget> { }
```

### Additional Example

Consume the target contract. A bridge translates the legacy end-of-input result into None.

```sc
let item = adaptedReader.TryRead();
```

## Definition

```sc
class <type> includes ObjectAdapter<TSource, TTarget> { ... }
```

Take a source object and map target method signatures to source methods or host-supplied bridge methods.

## Behavior

- Bind mappings statically. Require every target method to be mapped or implemented by the host. Diagnose incompatible signatures; conversions belong in explicit bridges.

## Alternatives

Write a small wrapper manually when most methods need custom conversion logic.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test renamed methods, overload mappings, explicit bridges, and invalid mappings.

## Open Questions

- How should overloads be named in the mapping syntax?
