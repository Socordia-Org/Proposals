# Nullable Reference Types

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add nullable reference type syntax, flow analysis, null-coalescing operators and enforcement of `notnull` constraints.

## Motivation

`none` can currently be assigned to any reference type and `notnull` only emits metadata. Teams need type and flow information to catch missing-value bugs without runtime checks everywhere.

## Example Usage

```sc
let name: string? = none;
let display = name ?? "anonymous";
name ??= "fallback";

func <Name><T>(<value>: T) where T: notnull {
    return value;
}
```

## Definition

```sc
<Type>?
<left> ?? <right>
<target> ??= <value>
where <TypeParameter>: notnull
```

## Behavior

- `T?` marks a reference value as maybe-`none`; ordinary reference types are non-nullable in checked contexts.
- Flow analysis tracks assignments, branches, checks and `??`/`??=` results.
- Accessing a maybe-null value without a check reports a diagnostic; `??` evaluates its left operand once and its right operand only when the left is `none`.
- `??=` evaluates the target and right-hand side according to the usual assignment rules and returns the resulting value.
- A nullable reference type cannot satisfy a `notnull` type argument or constraint; the diagnostic points at the offending type argument.
- `none` remains the runtime null value and existing APIs without annotations stay compatible through an opt-out mode.

## Alternatives

Only metadata attributes, runtime checks, or requiring explicit wrapper types. Flow analysis keeps source noise low while still detecting mistakes.

## Impact

- Compiler: nullable type nodes, flow state, diagnostics and metadata attributes.
- LSP: nullable syntax, completion and diagnostics on dereferences and assignments.
- Tests: flow branches, `??` short-circuiting, `??=` target evaluation, constraint failures and legacy compatibility.

## Open Questions

- Are nullability diagnostics warnings or errors by default?
- Which existing framework APIs receive annotations first?
