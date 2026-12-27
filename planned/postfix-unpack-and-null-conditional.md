# Postfix Unpack And Null-Conditional Access

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`value?` is an overloadable postfix operator that unpacks a value, for example `Option<T>` or `Result<T>`. `receiver!.Member` is a null-conditional access that skips the rest of the chain when the receiver is `none`.

## Motivation

Unpacking an option currently needs a check and a separate variable. Null-conditional access avoids long nested checks, as in C#.

## Example Usage

```sc
let user = found_user?;      // Option<User> -> User
let text = read_result?;     // Result<string> -> string

let name = user!.Profile!.DisplayName ?? "Unknown";
let length = user!.GetLabel(load_locale()).Length;
```

## Definition

```sc
<expression>?
<receiver>!.<member>
operator func unpacking(value: <Type>) -> <U>
```

## Behavior

- `?` is a postfix operator. It binds more tightly than binary operators, and `maybe? + 1` means `(maybe?) + 1`.
- It evaluates its operand exactly once.
- A user type declares `operator func unpacking` in the same way as other operators. The CLR name `op_Unpacking` stays.
- Without a matching overload, the compiler reports the error at the `?`.
- In a type position, `T?` stays the nullable spelling.
- For `Option<T>` and `Result<T>`, `?` yields the contained value on success. It is not a boolean presence test and does not return from the enclosing function.
- For an empty option or a failed result, the recommended behavior is to fail explicitly, not to return a default value.
- `Result<T>` currently has a boolean `op_Unpacking`. Changing it to a value return is a contract change that needs a migration plan.
- `!.` is a token of its own, not a prefix `!` before a dot. `?.` is not a null operator in Socordia.
- The receiver is evaluated once. When the receiver is `none`, the member access and its arguments are skipped, and the result is `none`.
- A value-type result becomes nullable.
- A chain stops at the first null. Each further receiver that may be null needs its own `!.`.
- The first stage supports reads and method calls. Null-conditional assignment is planned separately.

## Alternatives

Only the existing `Option` checks. These remain verbose for nested values.

## Impact

- Compiler: a postfix operator and a null-conditional branch.
- LSP: members after `!.` are offered the same way as after `.`, on the non-nullable receiver type.
- Tests: standard unpack, a user-defined overload, a missing overload, the difference from `T?`, mixed chains such as `(found_user?)!.Name`, and single evaluation of a receiver with side effects.

## Open Questions

- What exception should an empty option raise, and how does it match the library types?
- How does a migration from the boolean `Result` unpacking look?
