# Library Boundary Contract Tests

Status: In Progress\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add cross-assembly tests that verify macros, mixins and units survive the library boundary through their published metadata contracts.

## Motivation

Macros, mixins and units travel through different mechanisms (`MacroLibAttribute`, the template in `Describe()`, `MeasureAttribute`). Tests inside one assembly can pass while referenced-assembly consumers fail.

## Example Usage

```sc
// Consumer project references the library assembly built in the test fixture.
import Library.Macros;
let result = #libraryMacro();
```

## Definition

```sc
<TestFixture> {
    <LibraryAssembly>: <compiled-library>
    <ConsumerAssembly>: <compiled-consumer-referencing-library>
}
```

## Behavior

- A fixture builds a library assembly containing a macro, a mixin template and a unit measure.
- A separate consumer assembly references the compiled library and exercises all three features.
- Macro lookup honors explicit and implicit imports and reports missing imports clearly.
- Mixin expansion reconstructs the template from `Describe()` and produces the same members as in-assembly expansion.
- Unit conversions and measure metadata work through referenced assembly types.
- Tests fail when metadata is stripped, renamed or incompatible across compiler versions.
- The fixture runs in the normal test suite without relying on internals of the library assembly.

## Alternatives

Only test features inside one compilation or add ad hoc consumer projects. A dedicated boundary fixture catches packaging and metadata regressions early.

## Impact

- Tooling/Standard Library: test fixture projects and build wiring.
- Compiler: metadata emission/loading contract coverage.
- Tests: macros, mixins and units across a real assembly boundary.

## Open Questions

- Should this fixture also cover source generators once available?
- How are library and consumer compiler versions kept compatible?
