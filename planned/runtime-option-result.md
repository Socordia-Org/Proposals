# Runtime Option And Result Support

Status: In Progress\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Expand `Socordia.Runtime` with `Option<T>` and combinators for `Result<T>`/`Sealed<T>`, and define a shared unpack contract.

## Motivation

Error handling types exist but lack the combinators and option representation needed by idiomatic pipeline code. A consistent unpack contract lets syntax and runtime agree on success and failure values.

## Example Usage

```sc
let value = tryRead(path);
let length = value.Map(text => text.Length).OrElse(0);
```

## Definition

```sc
public union Option<T> {
    Some(T);
    None;
}

public func <Map>(result: Result<T>, <transform>: (<T>) -> U): Result<U>
public func <Bind>(option: Option<T>, <next>: (<T>) -> Option<U>): Option<U>
```

## Behavior

- `Option<T>` represents a present value or absence and uses the generic union representation.
- `Result<T>` and `Sealed<T>` provide mapping, binding, matching and fallback combinators without throwing for expected failures.
- Combinators preserve error information and evaluate user lambdas only for present/success values.
- The unpack contract specifies which cases unwrap directly and what diagnostic or runtime error occurs for failure cases.
- `Result<T>` and `Option<T>` interoperate with pattern matching and `??` where appropriate.
- Runtime APIs and docs cover nullability and value/reference element types.

## Alternatives

Only free helper functions or exception-based APIs. Runtime combinators keep expected failures explicit and composable.

## Impact

- Standard Library: `Option<T>`, combinator functions/types and unpack helpers.
- Compiler: relies on generic unions and existing failure types.
- Tests: happy paths, short-circuiting, error preservation, unpack failure and reference/value element types.

## Open Questions

- Should `Option<T>` be the preferred representation for nullable-free optional values?
- Which combinators belong in the first release?
