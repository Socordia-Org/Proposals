# StagedBuilder Mixin

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib variant of `Builder` that implements the Step Builder pattern. Its generated stage types make `Build()` available only after all required steps have been completed.

## Motivation

The existing `Builder` exposes `Build()` immediately. For an export request, the input and output format may both be mandatory; a missing step should be a compile-time error rather than a default value passed to the constructor.

## Example Usage

```sc
// Proposed syntax: Input and Format are required in that order.
class ExportRequest includes StagedBuilder(Input, Format) {
    let Input: string;
    let Format: string;
}

let request = ExportRequest.Builder::new()
    .WithInput("report.scs")
    .WithFormat("pdf")
    .Build();
```

### Additional Example

Keep an intermediate stage and branch from it. Each branch receives its own format without changing the other result.

```sc
let inputSet = ExportRequest.Builder::new().WithInput("report.scs");
let pdf = inputSet.WithFormat("pdf").Build();
let html = inputSet.WithFormat("html").Build();
```

## Definition

```sc
class <product> includes StagedBuilder(<required-member>, ...) { ... }
// Builder::new() starts at the first stage.
// With<RequiredMember>(value) returns the next stage.
// The final stage exposes Build() -> <product>.
```

The including type is the product type, analogous to `T` in a generic step builder. The proposed syntax does not require passing that type again.

## Behavior

- Required members are supplied in the declared order. An intermediate stage exposes its next required setter, not `Build()` or any later required setter.
- Transitions carry the supplied values forward. Reusing a previously retained stage must not overwrite the values of a later stage already obtained from it.
- Optional settings, if generated, are exposed on the final stage and do not change its readiness to build.
- `Build()` invokes the selected product constructor. Staging guarantees that arguments were supplied, not that their values satisfy domain invariants.
- Reject unknown or repeated required members and generated member name collisions. Because both mixins generate `Builder`, using `Builder` and `StagedBuilder` on the same type is not supported by this draft.

## Alternatives

- Keep the existing `Builder` and check required members at runtime. This permits any order but delays missing-step errors.
- Write the staged types by hand when the order or branching is specific to one workflow.

## Impact

- BaseLib: opt-in variant; the existing `Builder` is unchanged.
- Compiler and LSP: verify that mixin templates can generate the chained nested types and that completion exposes only the members of the current stage. No SDK setting is proposed.
- Tests: build with all steps, reject an early `Build()` and an out-of-order setter, and verify that two chains started from one stage keep their own values.

## Open Questions

- Can existing mixin arguments express the ordered member list, or is a different syntax needed?
- How should optional members and defaults be selected, and which constructor should the final stage call when multiple overloads match?
