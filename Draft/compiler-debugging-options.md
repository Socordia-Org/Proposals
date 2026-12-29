# Compiler Debugging Options

Status: Draft\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add compiler command-line options for inspecting compiler development output, starting with `--print-ast` and `--print-ir`.

## Motivation

Compiler development needs a quick way to inspect parsed syntax trees and lowered IR without attaching a debugger or writing temporary test code. A documented CLI surface makes bug reports and compiler tests easier.

## Example Usage

```sh
socordiac Program.scs --print-ast
socordiac Program.scs --print-ir
```

## Definition

```sh
socordiac <sources> --print-ast
socordiac <sources> --print-ir
socordiac <sources> --print-ast --print-ir
```

## Behavior

- `--print-ast` prints the parsed syntax tree after each declared source file in deterministic order.
- `--print-ir` prints the lowered IR immediately before backend emission.
- Output goes to standard output; normal diagnostics go to standard error without corrupting the dump.
- The options are compiler-development diagnostics and do not change emitted binaries; compilation fails if a requested dump cannot be produced.
- Tree output is stable enough for snapshot tests and includes node kinds, names and source locations.
- Both options work in direct compiler invocations and in tests through the shared driver options.
- No LSP UI is required in the first version.

## Alternatives

Add debug asserts, temporary logging or separate tools. Built-in flags are usable in CI and match how compiler bugs are reproduced.

## Impact

- Tooling/Compiler: CLI argument parsing, driver hooks and tree/IR printers.
- Tests: snapshot tests for AST and IR dumps, combined flags and stdout/stderr separation.

## Open Questions

- Which additional dumps (`--print-tokens`, `--print-lowered`) should follow later?
- Should dumps redact paths or absolute source locations?
