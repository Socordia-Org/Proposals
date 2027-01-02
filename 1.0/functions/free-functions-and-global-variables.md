# Free Functions And Global Variables

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A free function is declared outside any type and becomes a static method of the compilation's globals type. A global variable works the same way, and an initializer runs once before the globals are used.

## Motivation

Many programs need functions and shared values that do not belong to a type.

## Example Usage

```sc
let counter: i32 = 10;

func add(a: i32, b: i32) -> i32 -> a + b;

func main() -> none {
    let total = add(counter, 5);
}
```

## Definition

```sc
func <name>(<parameters>) -> <type> { <body> }
let <name>: <type> = <initializer>;
```

## Behavior

- A free function is a static method of the globals type of its compilation.
- A global variable is a static field of that type.
- A non-literal initializer runs in a generated static constructor.
- The initial value of an uninitialized global is the default of its type.
- A free `main` is the entry point for an executable.

## Alternatives

Require every function to be a member of a class. This is the approach of C#, but it adds boilerplate for small programs.

## Impact

- Compatibility: free functions were available before.
- Compiler: `CollectFunctionsListener`, `CollectGlobalVariablesListener` and `CompileFunctionsStage`.
- LSP: free functions and globals appear in completion and hover.
- Tests: `FeatureTests.GlobalVariable_AppliesInitializer` and `GeneratedStaticConstructor_IsCompilerGenerated`.

## Open Questions

- None for the implemented forms.
