# Type Tags

Status: Accepted
Area: Language
Author: Socordia Maintainers
Date: 2026-12-16

## Summary

Type tags put a value condition on a type, such as `positive even i32`. The compiler checks the condition at compile time where the value is known. Where it is not known, the compiler inserts a runtime check, so a violating value is always caught. A tag can be declared by the user or taken from the standard set in `Socordia.Base`.

## Motivation

Many functions only accept values in a subset of their type, such as non-zero divisors or non-negative counts. Today this is documented or checked at runtime, and a wrong value is only found when the program runs. A tag moves the check to compile time where the value is known, and keeps a runtime check where it is not.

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
- A tag written before an array type applies to the array itself, not to its elements: `not_empty i32[]` constrains the array, and `non_zero i32[]` is an error, because `non_zero` has no array overload.
- A tag on a return type is not checked at the `return`. The value is checked where it is used with a tagged type, such as a tagged variable, parameter or call argument, so the same check applies at each use.
- A value that is only known at runtime gets a runtime check, so the tag is still enforced. The compiler does not reject such a call.
- Parameters: when a parameter carries a tag, the check is emitted at the very beginning of the method body, before any other statement runs. A violating argument throws `System.ArgumentException`, or the subtype of the BCL throw helper used, and names the function, the parameter, and the tag.
- Variables: when a variable carries a tag, the check is emitted immediately before the value is stored into it, in its declaration and in every later assignment. The stored value is only written after the check succeeds. A violating value throws `System.InvalidOperationException` and names the variable and the tag.
- Before the compiler emits its own check for a parameter tag, it calls a .NET throw helper when one covers the tag condition exactly. For example, for integer and `decimal` base types, `ArgumentOutOfRangeException.ThrowIfZero` covers `non_zero`, `ThrowIfNegativeOrZero` covers `positive`, `ThrowIfNegative` covers `non_negative`, `ThrowIfGreaterThanOrEqual` covers `negative` and `ThrowIfGreaterThan` covers `non_positive`. For `f32` and `f64`, `ThrowIfLessThan` and `ThrowIfLessThanOrEqual` cover `non_negative` and `positive` and also reject `NaN`. `ArgumentException.ThrowIfNullOrEmpty` covers `non_empty` and `ArgumentNullException.ThrowIfNull` covers `notnull`. Where no helper matches exactly (for example `even`, `odd`, `finite` or float sign tags whose helper does not reject `NaN`), the compiler emits its own check and throws `ArgumentException`. `non_empty` uses `ThrowIfNullOrEmpty` and not `ThrowIfNullOrWhiteSpace`, because the tag allows whitespace.
- Variable checks never use the BCL throw helpers, because those throw the `ArgumentException` family; a violated variable tag always throws `System.InvalidOperationException`.
- The exception types are part of the standard library contract.
- A tag does not imply other tags.
- The standard tags are `non_zero`, `positive`, `non_negative`, `negative`, `non_positive`, `even`, `odd`, `finite`, `non_empty`, `empty` and `notnull`, each with a list of permitted base types.
- The standard tags are declared in `Socordia.Base` (`Tags/StandardTags.scs`) like any other `tag`. Collection tags such as `not_empty` and `empty` are declared with overloads per collection type (`ArrayList`, `Hashtable`, `T[]`, `IList<T>`, `ICollection<T>`, `IDictionary<K, V>`); a generic declaration matches its base types through the hierarchy, so `List<i32>` matches `IList<T>`.
- Each `tag` declaration emits a type `Tag<Name>` with one `TagAttribute` per overload. Its condition is compiled into static `Evaluate` methods, so the attribute carries no condition text.
- Sign conditions do not exclude infinity; `finite positive f32` requires both tags.
- `notnull` is permitted on reference types. Its condition is that the value is not `none`. A value type always satisfies it, so `notnull i32` is accepted and has no runtime effect. The compile-time check reports a `none` literal or a value known to be null. The runtime check throws when the value is `none`.

## Alternatives

Runtime checks alone, without compile-time checking. These are found late and add cost to every call.

Refinement types in a separate system. A tag keeps the type syntax familiar.

## Impact

- Compatibility: new keywords-like tag names; existing code is unaffected unless it uses such a name as a type.
- Compiler: a tag is a constraint on the base type. Known constants are checked at compile time. Other values get a runtime check at the start of the method (parameters) or before the store (variables); parameter checks call a BCL throw helper where one matches exactly.
- Runtime cost: each runtime check is a comparison. It is only emitted where the value is not provably valid at compile time.
- LSP: tags are offered after the type position and shown in hover.
- SDK: tag declarations are part of a library's metadata.
- Tests: accepted and rejected constants, combinations, order independence and duplicate tags; runtime violations throw per context (`ArgumentException` or a subtype on parameters, `InvalidOperationException` on variables) and use the BCL throw helpers where they match exactly.

## Open Questions

- None at this time.
