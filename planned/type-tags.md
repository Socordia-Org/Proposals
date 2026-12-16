# Type Tags

Status: Draft
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

Type tags put a value condition on a type, such as `positive even i32`. The compiler checks the condition at compile time where the value is known. Where it is not known, the compiler inserts a runtime check, so a violating value is always caught. A tag can be declared by the user or taken from the standard set in `Socordia.Base`.

## Motivation

Many functions only accept values in a subset of their type, such as non-zero divisors or non-negative counts. Today this is documented or checked at runtime, and a wrong value is only found when the program runs. A tag moves the check to compile time.

## Example Usage

```
let retries: non_negative i32 = 3;
let batch_size: positive even i32 = 8;

func divide(value: i32, divisor: non_zero i32) -> i32 {
    return value / divisor;
}

divide(12, 3);    // accepted
divide(12, 0);    // compile error
```

## Definition

```
// Tag use: one or more tags before the base type
let name: tag1 tag2 <base type> = value;

// Tag declaration
tag name(value: <base type>) where <condition>;
```

Tag names are lowercase, with underscores for multi-part names.

## Behavior

- All tags must hold. `positive even i32` accepts `8` but not `3` or `-2`.
- Order does not matter: `positive even i32` and `even positive i32` are the same type.
- A duplicate tag such as `even even i32` is an error.
- A tagged value can be passed to its base type, or to the same base type with fewer tags (`positive even i32` to `even i32` to `i32`).
- A value without a tag can gain one when the value is known at compile time and satisfies the condition. `divide(12, 3)` is accepted, `divide(12, 0)` is a compile-time error.
- A value that is known at compile time and violates the condition is a compile-time error.
- A value that is only known at runtime gets a runtime check, so the tag is still enforced. The compiler does not reject such a call.
- Parameters: when a parameter carries a tag, the check is emitted at the very beginning of the method body, before any other statement runs. A violating argument throws an exception that names the function, the parameter, and the tag.
- Variables: when a variable carries a tag, the check is emitted immediately before the value is stored into it, in its declaration and in every later assignment. The stored value is only written after the check succeeds. A violating value throws an exception that names the variable and the tag.
- Each runtime check throws the same exception type, `System.ArgumentOutOfRangeException` for a violated tag on a parameter and `System.InvalidOperationException` for a violated tag on a variable. The exact types are part of the standard library contract and can be changed before the feature ships.
- A tag does not imply other tags.
- The standard tags are `non_zero`, `positive`, `non_negative`, `negative`, `non_positive`, `even`, `odd`, `finite`, `non_empty` and `notnull`, each with a list of permitted base types.
- `notnull` is permitted on reference types. Its condition is that the value is not `none`. A value type always satisfies it, so `notnull i32` is accepted and has no runtime effect. The compile-time check reports a `none` literal or a value known to be null. The runtime check throws when the value is `none`.

## Alternatives

Runtime checks that throw on a violation. These are found late and add cost to every call.

Refinement types in a separate system. A tag keeps the type syntax familiar.

## Impact

- Compatibility: new keywords-like tag names; existing code is unaffected unless it uses such a name as a type.
- Compiler: a tag is a constraint on the base type. Known constants are checked at compile time. Other values get a runtime check at the start of the method (parameters) or before the store (variables).
- Runtime cost: each runtime check is a comparison. It is only emitted where the value is not provably valid at compile time.
- LSP: tags are offered after the type position and shown in hover.
- SDK: tag declarations are part of a library's metadata.
- Tests: accepted and rejected constants, combinations, order independence and duplicate tags.

## Open Questions

- How are tags written on arrays? `non_zero i32[]` could mean the element type or the array itself.
- Should a variable check happen before each store, or only before the variable is used in a call? The current proposal uses the store point, because that keeps an invalid value out of the variable.
- Should a tag on a return value be checked before the `return`?
- Does `finite positive f32` need both tags, or does `positive` imply some of the same guarantees?
- Should `notnull` on a value type be rejected instead of accepted as a no-op? The current proposal accepts it.
