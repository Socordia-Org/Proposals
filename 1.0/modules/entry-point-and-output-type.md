# Entry Point And Output Type

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A project that is not a library must declare a free function `main`. The `OutputType` setting chooses between an executable and a library.

## Motivation

An executable needs a well-defined start. A library should not require one.

## Example Usage

```sc
func main() -> none {
    print("hello");
}
```

## Definition

```sc
func main() -> none { <body> }
```

## Behavior

- A project with `OutputType` other than `Library` needs a free function `main`. The CLI defaults to `Exe`.
- A library (`OutputType` set to `Library`, `--output-type Library` or `--library`) needs no `main`.
- Methods named `main` in classes, structs, interfaces or `implement` blocks do not count.
- A missing entry point is reported with a clear message.

## Alternatives

Infer the entry point from the file name. This is fragile when a project has several files.

## Impact

- Compatibility: projects that declared `main` as a free function are unchanged.
- Compiler: `ValidateEntryPointStage` and `DriverSettings.OutputType`.
- Build: `SocordiaBuildTask` passes `OutputType` through.
- Tests: `EntryPointTests`.

## Open Questions

- None for the implemented forms.
