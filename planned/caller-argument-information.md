# Caller Argument Information

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Optional `string` parameters can be filled at the call site from the caller's source. `@CallerArgumentExpression` uses the .NET convention and supplies the written expression. `@CallerArgumentName` is a Socordia extension and supplies the written name of a simple identifier or member.

## Motivation

Assertion helpers and loggers want to show what they were given, such as `total > limit`, without the caller writing it twice.

## Example Usage

```sc
func check(condition: bool, @CallerArgumentExpression("condition") expression: string = "") {
    if (!condition) { print(expression); }
}

func report(value: i32, @CallerArgumentName("value") name: string = "") {
    print(name);
}

check(total > limit);        // expression: "total > limit"
report(invoice_total);       // name: "invoice_total"
report(order.Total);         // name: "Total"
report(invoice_total + 1);   // no single name: default ""
```

## Definition

```sc
@CallerArgumentExpression("<parameter>")
@CallerArgumentName("<parameter>")
```

## Behavior

- `@CallerArgumentExpression` takes the written expression of the argument. For `check(condition: total > limit)` the text is `total > limit`, without the argument label. The expression is still evaluated exactly once.
- `@CallerArgumentName` gives the written name of a simple identifier, or of the last member of a direct field or property access. It is not the parameter name or the argument label. For calls, literals and compound expressions the declared default stays.
- The attribute names another existing parameter of the same signature.
- An explicitly passed text takes precedence. If the referenced argument was also omitted, the declared default applies.
- The attribute is applied after overload resolution and named argument mapping.
- Invalid names, contradictory caller attributes, and a receiver that is not optional or not declared as `string` are reported at the attribute.
- `@CallerArgumentName` is written as Socordia metadata across assembly boundaries. C# does not fill this parameter automatically.

## Alternatives

Evaluate the expression at runtime into a string. This costs time on every call, and it is not possible for names.

## Impact

- Compiler: call-site filling after overload resolution. Depends on named arguments.
- LSP: parameter names of the same signature are offered in the attribute.
- Tests: positional and named arguments, expressions with side effects, explicit override, and a missing name. C# interop for `@CallerArgumentExpression`, and a Socordia library round trip for `@CallerArgumentName`.

## Open Questions

- Should `@CallerArgumentName` also name the last part of a call chain?
