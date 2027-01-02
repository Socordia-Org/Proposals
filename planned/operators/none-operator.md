# None Operator

Status: In Progress\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-18

## Summary

A type can declare a nullary `none` operator that is called when the bare `none` literal is converted to that type. This lets a type such as `Option<T>` produce its own typed empty value when it is assigned `none`.

## Motivation

Today `none` is the untyped absent value, mainly for reference types. Types with their own representation of absence, such as `Option<T>` or `Result<T>`, currently need an explicit factory at every place where a value is missing (`Option::empty()`). Writing `none` there reads naturally and keeps the missing case visible at the use site.

The language already has a nullary `default` operator with the same "no operand" shape (`operator func default() -> T`), so an operator for the `none` source literal fits the existing operator model.

## Example Usage

```sc
class Option<T>
{
    let Present: bool;
    let Value: T;
}

implement Option<T>
{
    operator func none() -> Option<T>
    {
        return Option<T>::empty();
    }
}

func find(id: i32) -> Option<string>
{
    return none;
}

func main()
{
    let mut user: Option<string> = none;
    let fallback: Option<string> = none;
    user = none;
    let first = first_or_none(none);
}
```

## Definition

```sc
implement <Type>
{
    operator func none() -> <Type>
    {
        <body>
    }
}
```

The operator has no value operands and returns the declaring type. It is emitted as the static special-name method `op_None`, like the other operators.

## Behavior

- The operator is called when the bare `none` literal appears in a value position with a known expected type and that type declares a `none` operator.
- Value positions include a declaration initializer (`let x: T = none;`), an assignment (`x = none;`), a call argument (`f(none)`), a return value (`return none;`) and a field initializer.
- For a generic type, the operator is taken from the constructed type: assigning `none` to `Option<string>` calls the `none` operator of `Option<string>`.
- A declared `none` operator takes precedence over the built-in `none` value of a reference type, so an `Option` class can return a typed empty singleton instead of `null`.
- A type without a `none` operator keeps the current behavior: reference types accept `none`, value types reject it unless a nullable form or another conversion allows it.
- The operator only handles the bare `none` literal. Comparisons and patterns such as `x == none` and `x is none` do not call the `none` operator.
- `default` and `default(T)` keep using the `default` operator or the CLR default value, not the `none` operator.
- A `none` operator whose return type is not the declaring type, or that declares value operands, is reported as an error.

## Alternatives

Explicit factory calls such as `Option::empty()` everywhere. This is unambiguous but verbose and hides the missing case in noise.

Making `none` a nominal source type with implicit conversion operators. That would change the meaning of `none` in existing code and depend on implicit conversion operators, which are not implemented.

Hard-coding an `Option` special case in the compiler. That would not help other types with their own empty value, such as `Result<T>` or library-specific optional types.

## Impact

- Compatibility: code that assigns `none` to a type without the operator is unchanged. The new operator name is only accepted inside `implement` blocks.
- Compiler: add `none` to the nullary operator table (`op_None`); make the conversion of a bare `none` literal check the expected type for a `none` operator before the built-in reference-value handling. The binding sites that pass an expected type to `CreateValue` must use it (declaration, assignment, argument, return, field initializer).
- LSP: offer `none` after `operator` where operator names are completed, and report a wrong return type or operand count at the declaration.
- Tests: declaration, assignment, argument, return and field initializer; generic `Option<T>`; a reference type whose operator wins over `null`; a value type with an operator; unchanged behavior without an operator; comparisons and patterns remain unaffected; wrong return type and operand count.

## Open Questions

- Should an omitted argument with a parameter default of `none` call the operator at the call site? Default values are metadata constants and cannot hold the operator's result.
- Should `default(T)` fall back to the `none` operator when the type has no `default` operator?
- Should `x == none` or `x is none` be overloadable as well, or is the conversion-only form enough?
- May an abstract type or interface declare a `none` operator that returns a derived instance?
