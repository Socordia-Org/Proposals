# StagedBuilder Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib variant of `Builder` that implements the Step Builder pattern. Its generated stage types make `Build()` available only after all required steps have been completed.

## Motivation

The existing `Builder` exposes `Build()` immediately. For an export request, the input and output format may both be mandatory; a missing step should be a compile-time error rather than a default value passed to the constructor.

## Example Usage

```sc
// Input and Format are required in that order.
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
// <product>.Builder::new()            the first stage
// With<RequiredMember>(value)         returns the next stage
// With<OptionalMember>(value)         on ReadyStage, returns ReadyStage
// Build() -> <product>                on ReadyStage
```

The stages are nested classes of the product: `Builder`, one `<Member>Stage` for each further required member, and `ReadyStage`. Without required members `Builder` is the only stage.

## Behavior

- Required members are supplied in the order of the mixin arguments. A stage offers its next required setter only.
- Every other member the constructor takes is optional and set on the last stage. One that is not set gets the default of its type.
- A stage never changes. Every `With` returns a new instance, so a kept stage can be branched.
- `Build()` calls the constructor of `Constructor`, which the mixin includes. It takes the inherited parameters, the fields and the properties with a setter.
- Staging guarantees that values were supplied, not that they satisfy domain invariants.
- Unknown or repeated required members and collisions with the stage names are errors. `Builder` and `StagedBuilder` cannot be used on the same type.

## Alternatives

- Keep the existing `Builder` and check required members at runtime. This permits any order but delays missing-step errors.
- Write the staged types by hand when the order or branching is specific to one workflow.
- Mark required members with an attribute on the field or property. The mixin arguments were chosen because they also give the order.

## Impact

- BaseLib: opt-in mixin `StagedBuilder`; the existing `Builder` is unchanged.
- Compiler: the mixin script function `constructionMembers(type)` lists the values a type is built from.
- LSP: completion of member names in `StagedBuilder(...)` and of the members of the current stage.
- Tests: required steps, early `Build()` and out-of-order setters, branched stages, optional members and errors.

## Open Questions

- Should an optional member keep its field initializer instead of getting the default of its type?
