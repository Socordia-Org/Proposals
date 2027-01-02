# Constant Expected Argument

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-17

## Summary

A parameter marked with `@ConstantExpected` must receive a value that is known at compile time. A call that passes a
run-time value is an error at the argument. The marker is emitted as `ConstantExpectedAttribute`, as C# does.

## Motivation

Some APIs accept only a fixed value, such as a radix, a format or a flag set. A run-time value there is a mistake that is
found late, or not at all.

- A `format` parameter that takes `"d"`, `"x"` or `"f"` silently falls back to a default for any other text.
- A shift count or a buffer size computed at run time passes the compiler and fails only when it is used.
- The C# `ConstantExpectedAttribute` marks the same intent, and the editor shows the mistake before the build.

## Example Usage

```sc
func format(value: i32, @ConstantExpected radix: i32) -> string {
    return to_text(value, radix);
}

func main() {
    let a = format(255, 16);     // allowed: a literal
    let r = 16;
    let b = format(255, r);      // allowed: a constant folded from the literal
    let c = format(255, input()); // error: not a compile-time constant
}
```

## Definition

```sc
@ConstantExpected
<parameter>: <type>
```

The attribute is written on a parameter of a function or constructor. It has no arguments.

## Behavior

- A value is a compile-time constant when the compiler's constant folding evaluates it, for example a literal, a `const`
  name, or an arithmetic expression of constants. This is the same folding that already exists for constants.
- An argument that is not a compile-time constant is an error at that argument. The error names the parameter.
- The attribute is checked at each call that the compiler resolves. Calls through a delegate variable are checked against
  the delegate's signature, which carries no attribute in this version.
- The attribute has no effect on the value at run time. The compiler emits `ConstantExpectedAttribute` on the parameter.
- A parameter that is left out and takes a default value is checked against the default, which must be a constant.
- The attribute on a parameter of a type that is not a primitive or `string` is an error.

## Alternatives

- **An enum parameter.** An enum restricts the values, but it is a new type for every API. The attribute keeps the
  type and restricts only how the value is produced.
- **A run-time check.** A check that throws at run time is found late. The compile-time check reports at the call.

## Impact

- Compatibility: `ConstantExpected` is a new attribute name. Existing code that has no attribute is unchanged.
- Compiler: checks each argument carrying the attribute with the existing constant folding, and emits the attribute on the parameter.
- LSP: the attribute is shown in hover; an argument that is not constant is reported in the editor.
- SDK: no change.
- Tests: a literal and a `const` name are accepted; a run-time value is rejected at the argument; a default value is
  checked; the attribute is emitted on the parameter.

## Open Questions

- Should a constant of a user type be accepted, or only primitives and `string`?
- Should a `string` argument be checked for content, for example that a format is one of a known set? This proposal
  checks only that the value is constant.
- Does the check run on calls through a delegate when the delegate type declares the attribute?
