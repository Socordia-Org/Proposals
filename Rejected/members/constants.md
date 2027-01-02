# Constants

Status: Rejected\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Decision

Rejected on 2026-12-17. Socordia will not add a const declaration with this design. The feature is removed from the planning.

## Summary

A `const` declaration binds a name to a value that is known at compile time and cannot be changed. Constants can be declared at module level and inside function bodies, and the type annotation is optional.

## Motivation

Programs use named values that never change, such as limits, timeouts and fixed strings. Today these are either global variables, which can be reassigned, or literals repeated across the code, which hide their meaning. A constant gives the value a name, keeps it from changing, and lets the compiler insert the value directly.

## Example Usage

```sc
const MAX_PLAYERS: i32 = 22;
const TIMEOUT_MS = 5_000;
const APP_NAME: string = "Soccordia";

func main() -> none {
    const half = MAX_PLAYERS / 2;
    let slots = half * 2;
}
```

## Definition

```sc
const <name>: <type> = <initializer>;
const <name> = <initializer>;
```

The declaration is allowed at module level and as a statement in a function body.

## Behavior

- A constant is immutable. Assigning to it is a compile error.
- The type annotation is optional. When it is omitted, the type is inferred from the initializer, as for `let`.
- The initializer must be a constant expression. It may consist of literals, other constants and arithmetic or logical operators on them. Function calls, `new` and member access on non-constant values are compile errors.
- A module-level constant is a static member of the globals type of its compilation, like a global variable, but it has no static constructor and no runtime initialization.
- A local constant is evaluated at compile time. It is not a runtime local and does not occupy a stack slot.
- Every use of a constant is replaced by its value. A constant does not need a storage location at runtime.
- A constant can be used wherever a literal of the same type can be used, including in other constant initializers.
- Constants are declared before they are used in a constant initializer. Forward references between module-level constants are a compile error.
- A local constant may shadow a module-level constant or a parameter in an inner scope, as `let` does.
- The `const` keyword is reserved. An existing identifier named `const` must be renamed.

## Diagnostics

| ID | Severity | Condition |
| --- | --- | --- |
| `SOC025` | Error | An assignment targets a binding that is not declared as `mut`. This covers `let` bindings without `mut`, parameters without `mut` and constants. |

The check applies to every assignment, including compound assignments such as `+=`. The diagnostic is reported at the assignment target and names the binding that cannot be changed. A `mut` binding is not flagged.

## Alternatives

Use `let` for all values. This gives no guarantee that the value does not change, and the compiler cannot inline it.

Require the type on every constant. This keeps the declaration explicit, but it adds noise for literals whose type is obvious. Making the type optional follows the behavior of `let`.

Allow module-level constants only. This is simpler, but it forces local magic numbers to stay in the code, which is the problem the feature should solve.

## Impact

- Compatibility: `const` is a new keyword. Existing code that uses `const` as an identifier must be changed.
- Compiler: a new constant-evaluation step is needed. It must report non-constant initializers and assignments to constants.
- LSP: constants appear in completion and hover with their resolved value and type.
- Tests needed:
  - a module-level constant with and without a type annotation
  - a local constant with and without a type annotation
  - assignment to a constant is a compile error (`SOC025`)
  - assignment to a non-`mut` `let` binding or parameter is a compile error (`SOC025`)
  - assignment to a `mut` binding is accepted
  - a non-constant initializer is a compile error
  - a constant used in another constant initializer
  - forward reference between module-level constants is a compile error

## Open Questions

- None.

