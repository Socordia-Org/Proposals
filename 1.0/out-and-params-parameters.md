# Out And Params Parameters

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

An `out` parameter lets a function write into a caller's variable. A `params` parameter collects any number of trailing arguments into an array.

## Motivation

`out` is needed for APIs that return more than one value, and `params` for variadic calls such as formatting functions.

## Example Usage

```sc
func parse(text: string, out value: i32) -> bool {
    value = 42;
    return true;
}

func sum(...values: i32) -> i32 {
    let mut total = 0;
    for v in values { total = total + v; }
    return total;
}

let mut number: i32 = 0;
parse("42", number);
let s = sum(1, 2, 3);
```

## Definition

```sc
func <name>(<parameters>, out <name>: <type>) -> <type> { <body> }
func <name>(...<name>: <type>) -> <type> { <body> }
```

## Behavior

- An `out` parameter is a pointer to the caller's variable, and the caller must pass a variable.
- An `out` parameter works on free functions, members and interface members.
- A `params` parameter is declared as an array and marked with `ParamArrayAttribute`.
- Trailing arguments of a call are packed into the array.
- The name of the `params` parameter is required so the body can read the array.

## Alternatives

Tuples as return values. This was not chosen for `out` because .NET callers expect `out` parameters.

## Impact

- Compatibility: `out` was available only on free functions before.
- Compiler: `Utils.ConvertArguments` and `ParameterDeclarationParser`.
- LSP: the parameter kind is shown in signature help.
- Tests: `FeatureTests.OutParameter_WritesCallerVariable`, `ParamsTests` and `ReferencedFunctionTests`.

## Open Questions

- Resolved: a params parameter accepts an array literal as its argument, and the array is passed as the params array.
- Limitation: a call from another compilation finds the params function when its namespace is imported. Without the import, no function of the library is found, params or not.
