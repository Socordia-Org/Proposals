# Init Accessors

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Support `init` property accessors that can be written only during object initialization.

## Motivation

Properties that are immutable after creation currently need constructor parameters or read-only backing fields. `init` keeps object-initializer syntax while preventing later mutation.

## Example Usage

```sc
public class Endpoint {
    public prop Host: string { get; init; }
}

let endpoint = Endpoint::new() { Host = "localhost" };
```

## Definition

```sc
prop <Name>: <Type> { get; init; }
prop <Name>: <Type> { get; init; set; } // if needed by the property syntax
```

## Behavior

- An `init` accessor is callable in `Type::new() { ... }` initializers and in code executed during construction of the declaring instance.
- Assigning to an `init` property after initialization is a compile-time error.
- Reading an `init` property is allowed at any time; it must be assigned before the instance escapes construction or have a default value.
- Metadata emits the expected setter accessor and. `required` members can use `init`.
- The existing property metadata limitation remains tracked separately and does not change source semantics.

## Alternatives

Constructor parameters only, or ordinary `set` properties with documentation. `init` expresses the restriction in the type and lets LSP and the compiler enforce it.

## Impact

- Compiler: parser and binder support, initialization-context tracking and accessor emission.
- LSP: completion and diagnostics for `init` accessors and initializer assignments.
- Tests: initializer success, assignment after creation failure, construction-time assignment and inheritance cases.

## Open Questions

- Should an `init` accessor be allowed without `get`?
- How are derived constructors and base initializers checked?
