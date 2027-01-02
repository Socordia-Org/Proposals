# FactoryMethod Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Apply Factory Method by delegating product creation to a type-supplied hook.

## Motivation

Import variants should share a creation entry point while choosing different reader implementations.

## Example Usage

```sc
// Proposed composition; constructor arguments and hooks omitted.
class ImportJob includes FactoryMethod<TProduct> { }
```

### Additional Example

The caller uses the same entry point regardless of whether the job creates a CSV reader or a JSON reader.

```sc
let reader = job.Create();
let records = reader.ReadAll();
```

## Definition

```sc
class <type> includes FactoryMethod<TProduct> { ... }
```

Expose Create() backed by a protected CreateProduct hook supplied by the host type.

## Behavior

- Invoke the hook once per Create call and return its product. Do not cache results or suppress errors. A virtual hook can support derived factories.

## Alternatives

Pass a factory delegate instead of using a type-level hook.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and LSP: use existing mixin composition where possible; verify that generated members bind and are discoverable. No SDK setting is proposed.
- Tests: Test product selection through the base API and exception propagation.

## Open Questions

- What pre- or post-creation steps justify the mixin over a hand-written wrapper?
