# Async And Await

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`async` marks a function that returns `Task`, `Task<T>`, `ValueTask` or `ValueTask<T>`. `await` waits for a task inside such a function. The feature requires target framework `net11.0` or later.

## Motivation

Asynchronous I/O is needed for most applications, and the language should use the .NET runtime's async model directly.

## Example Usage

```sc
async func Load(path: string) -> Task<string> {
    let text = await File::ReadAllTextAsync(path);
    return text;
}
```

## Definition

```sc
async func <name>(<parameters>) -> Task | Task<T> | ValueTask | ValueTask<T> { <body> }
await <expression>
```

## Behavior

- `return` in an async function yields the result type of the task, or nothing for `Task` and `ValueTask`.
- `await` is a prefix expression and binds more tightly than binary operators.
- `await` outside an async function is an error.
- An async function without a body, or with a non-task return type, is an error.
- The method is marked with the runtime async implementation attribute.

## Alternatives

Use a library-level task API without language support. This would not allow `await` to suspend the function.

## Impact

- Compatibility: the feature is new in this version and requires `net11.0`.
- Compiler: `RuntimeAsync` and `AwaitExpressionListener`.
- Analyzers: `SOC024` warns about an async function without `await`.
- Tests: `AsyncAwaitTests` covers all four return types, the target framework error and the diagnostics.

## Open Questions

- Async iterators are planned in the roadmap, not yet implemented.
