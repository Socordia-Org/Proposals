# Delegate Types

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A `delegate` declaration creates a named delegate type that can hold lambdas and method groups. The declaration has no body, and calling a delegate variable works like calling a function.

## Motivation

Lambdas need a delegate type to bind to. Without a way to declare one, only the generic `Func` and `Action` types are available, and events need named delegates as well.

## Example Usage

```sc
public delegate Transform(value: i32) -> i32;
public delegate Notify(message: string);
```

## Definition

```sc
public delegate <Name>(<parameters>) -> <type>;
public delegate <Name>(<parameters>);
```

## Behavior

- A delegate declaration has a name, a parameter list and an optional return type after `->`. Without a return type the delegate returns nothing.
- The declaration is emitted as a delegate type with an `Invoke` method, derived from the .NET multicast delegate base.
- A variable of the delegate type can be assigned from a function name and called with arguments checked against the signature.
- Generic delegates such as `delegate Map<T>(...)` and variance are not part of this stage.

## Alternatives

Only `Func` and `Action` from the BCL. These cannot carry parameter names or a domain name.

## Impact

- Compatibility: `delegate` is a reserved keyword. The parser stub currently throws, so no existing program uses it.
- Compiler: the parser, a new type, and checks for argument count and types at calls.
- Interop: a C# library can use the emitted type.
- LSP: the delegate signature is shown in hover.
- Tests: a parser test for each signature form, a fixture that calls a delegate through a variable, a C# library using the type, and negative calls with a wrong argument count and wrong type.

## Implementation Status

- Done: delegate declarations emit a sealed MulticastDelegate type with runtime-implemented Invoke and constructor, a function name assigned to the delegate type is bound to a matching static function, and calls through the variable invoke it.
- Done: calls through a delegate variable check the argument count and types against Invoke and report a compile error otherwise.
- Done: a function name with a different signature is reported with both signatures, and the variable is still declared so no second error follows.
- Not yet done: a function name that does not match the signature gives no hint about the closest overload.

## Open Questions

- Should a delegate declaration be allowed in a class body, or only at module level?



