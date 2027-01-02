# Runtime Option And Result Support

Status: In Progress\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Expand `Socordia.Base` with `Option<T>` and `Result<T, E>` as generic unions, their combinators as member functions, and a shared unpack contract.

## Motivation

Error handling types exist but lack the combinators and option representation needed by idiomatic pipeline code. A consistent unpack contract lets syntax and runtime agree on success and failure values.

## Example Usage

```sc
let text = tryRead(path);
let length = text.Map(value => value.Length).UnwrapOr(0);
```

## Definition

```sc
public union Option<T>(Some<T>, Unit);
public union Result<T, E>(Ok<T>, Err<E>);

implement Option<T> {
    static func Some(value: T) -> Option<T>
    static func None() -> Option<T>
    func IsSome() -> bool
    func IsNone() -> bool
    func Map<U>(mapper: System.Func<T, U>) -> Option<U>
    func AndThen<U>(next: System.Func<T, Option<U>>) -> Option<U>
    func OrElse(fallback: Option<T>) -> Option<T>
    func UnwrapOr(fallback: T) -> T
    func Unwrap() -> T
    static operator func unpacking(option: Option<T>) -> T
}

implement Result<T, E> {
    static func Ok(value: T) -> Result<T, E>
    static func Err(error: E) -> Result<T, E>
    func IsSuccess() -> bool
    func IsFailure() -> bool
    func Map<U>(mapper: System.Func<T, U>) -> Result<U, E>
    func MapErr<F>(mapper: System.Func<E, F>) -> Result<T, F>
    func AndThen<U>(next: System.Func<T, Result<U, E>>) -> Result<U, E>
    func OrElse(fallback: Result<T, E>) -> Result<T, E>
    func UnwrapOr(fallback: T) -> T
    func Unwrap() -> T
    func UnwrapErr() -> E
    static operator func unpacking(result: Result<T, E>) -> T
}
```

`Some`, `Unit`, `Ok` and `Err` are the case types of the unions. Each union's methods are declared in an `implement` block in a file of their own.

## Behavior

- `Option<T>` holds a value (`Some<T>`) or is empty (`Unit`). Its methods are members of the union.
- `Result<T, E>` holds a value (`Ok<T>`) on success or an error (`Err<E>`) on failure.
- `Map`, `AndThen` and `OrElse` do not throw for expected failures. They evaluate the user function only for a present value or a success.
- `MapErr` maps the error of a failure and keeps a success unchanged.
- `Unwrap` and `UnwrapErr` throw `InvalidOperationException` when the case does not match. `UnwrapOr` returns the fallback instead.
- The postfix unpack `?` uses the `unpacking` operator and throws like `Unwrap` when the value is missing.
- Not yet implemented: pattern matching over `Option<T>` and `Result<T, E>`, and the `??` operator for them.

## Alternatives

Only free helper functions or exception-based APIs. Member functions on the union keep expected failures explicit and composable, and free functions would need a module path at every call.

## Impact

- Standard Library: `Socordia.Base/Values/Option.scs`, `Option.implementation.scs`, `Result.scs` and `Result.implementation.scs`. Implemented.
- Compiler: a method of a union receives `self` by reference, and a cast to a case of a union reads its payload. Implemented in the union work.
- Tests: `OptionTests`, `ResultTests` and `UnpackingTests` cover the combinators and unpacking. Implemented.
- Remaining: pattern matching and `??` for `Option<T>` and `Result<T, E>`.

## Open Questions

- Which combinators belong in the first release? The implemented set is listed in Definition.
