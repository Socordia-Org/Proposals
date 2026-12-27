# Using Declarations

Status: Draft\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Allow a blockless `using` variable declaration that disposes an `IDisposable` value at the end of its enclosing scope.

## Motivation

The existing `#use(name = expression) { ... }` macro requires a block and indentation. A declaration form keeps disposal tied to scope without nesting the code.

## Example Usage

```sc
func ReadAll(path: string): string {
    using let file = open(path);
    let text = file.ReadToEnd();
    return text;
}
```

## Definition

```sc
using let <name> = <expression>;
using <Type> <name> = <expression>; // optional typed form
```

## Behavior

- The declaration binds `<name>` until the end of the enclosing block.
- The value is disposed exactly once in reverse declaration order when the scope exits normally, via `return`, `break`, `continue` or an exception.
- The expression type must implement `System.IDisposable`; the diagnostic points at the expression or declaration.
- The initializer is evaluated once before binding; if it evaluates to `none`, no dispose call is made.
- Multiple declarations in one scope are disposed in reverse order; disposal failures follow normal exception rules.
- The binding is read-only and cannot be reassigned.

## Alternatives

Keep only the `#use` block macro, or write explicit `try/finally` blocks. The declaration form removes nesting while keeping the same semantics.

## Impact

- Compiler: parser statement form, scope binding and lowering to try/finally.
- LSP: completion, hover, goto and unused-binding diagnostics.
- Tests: normal exit, returns, exceptions, multiple declarations, `none` values and non-disposable errors.

## Open Questions

- Should the typed form be part of the first version?
- Can `using` declarations appear in switch or loop bodies without extra scoping rules?
