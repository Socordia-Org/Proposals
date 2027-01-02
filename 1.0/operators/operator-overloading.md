# Operator Overloading

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`operator func` inside an `implement` block defines an operator for a type. The operator is emitted as a static method with the .NET operator name, so `a + b` calls it.

## Motivation

Types such as vectors, money or units need arithmetic that reads like the mathematical notation.

## Example Usage

```sc
class Box {
    let Value: i32;
}

implement Box {
    operator func add(lhs: Box, rhs: Box) -> Box {
        return Box::new(lhs.Value + rhs.Value);
    }
}

let sum = a + b;
```

## Definition

```sc
operator func <name>(<lhs>, <rhs>) -> <type> { <body> }
```

## Behavior

- Both operands are declared in the signature, as in C#.
- The method is emitted as `op_*` with `SpecialName`.
- `==` and `!=` are two separate declarations.
- A declaration with the wrong number of operands is reported.
- An operator that has no declaration for the operand types is reported as an error.
- An unknown operator name stays a plain static method.
- `<<`, `>>` and `**` can be overloaded with `left_shift`, `right_shift` and `power`; see [bit-and-power-operators](./bit-and-power-operators.md).
- On a type of another assembly, an `operator func` in an `implement` block is emitted into an extension holder class and found by its operand types; see [extension-methods](../functions/extension-methods.md).

## Alternatives

Operator methods with a different name, such as `Add`. This would not be callable with the operator syntax.

## Impact

- Compatibility: operator declarations were supported before.
- Compiler: `OperatorNames` and `OperatorOverloadingHelpers`.
- LSP: operators appear in completion after `implement`.
- Tests: `OperatorOverloadingTests` and `Operator_IsEmittedUnderItsCilName`.

## Open Questions

- Implicit and explicit conversion operators are a separate feature and are not decided here.
