# Modulo Operator Overloading

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow a user-defined `operator func mod` to back the `%` operator through the `op_Modulus` runtime contract.

## Motivation

Built-in integer and floating-point remainder works, and a custom type can declare `operator func mod`. The operator-name table maps `mod` to `op_Modulus`, and the compiler uses the custom operator for `%`.

## Example Usage

```sc
public struct Duration {
    public prop Ticks: i64 { get; set; }

    operator func mod(lhs: Duration, rhs: Duration) -> Duration {
        return Duration::new(Ticks = lhs.Ticks % rhs.Ticks);
    }
}

let rest = first % second;
```

## Definition

```sc
operator func mod(lhs: <Type>, rhs: <Type>) -> <ResultType>
```

## Behavior

- A user-defined `mod` operator is selected when either operand is a user type and no built-in remainder applies.
- `%` remains the binary remainder when a value follows it and the postfix percentage operator otherwise.
- The emitted metadata method is named `op_Modulus` and is visible to C# consumers.
- Built-in integer and floating-point remainder behavior is unchanged.
- A missing or ambiguous `mod` operator reports a normal operator diagnostic at the expression.
- Result type and operand conversions follow the existing operator-overloading rules.
- Compound assignment `%=` is not part of this proposal.

## Alternatives

Restrict `%` to built-in numeric types or expose only a named library function. Operator overloading already supports arithmetic and should be consistent for remainder.

## Impact

- Compiler: binding, overload resolution and metadata emission for custom `mod`.
- LSP: hover, signature help and diagnostics for user-defined modulo operators.
- Tests: fixture under `Fixtures/Features/`, signed/unsigned interaction, percentage ambiguity, C# metadata visibility and missing-operator errors.

## Open Questions

- None.
