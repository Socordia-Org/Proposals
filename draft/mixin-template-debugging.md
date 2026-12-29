# Mixin Template Debugging

Status: Draft\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add a way to inspect mixin template expansion, including rule selection, member loops, placeholder values and the resulting source.

## Motivation

When a mixin expands unexpectedly, authors currently have to read the generated compiler output or add temporary errors. A dedicated debugging view makes rule choice and template values explainable.

## Example Usage

```sh
socordiac MyProject.scproj --dump-mixin-expansion MyMixin --target MyType
```

## Definition

```sh
socordiac <project-or-file> --dump-mixin-expansion <mixin-or-type> [--target <type>] [--format <text|json>]
```

## Behavior

- The report lists the selected template rule for each target, available rules and why alternatives were not chosen.
- Each executed member loop is shown with its iterator values, count and generated members.
- Placeholder substitutions are shown with their source value and rendered result.
- The expanded source is included with source locations mapped back to the template and call site.
- Expansion errors and skipped members appear at the point in the report where they occur.
- The command does not change compilation output and works the same from CLI or tests.
- `--format json` emits a machine-readable report for tooling.

## Alternatives

Only expand generated source into temporary files or require an LSP debugger first. A CLI report is useful in build logs and tests and can later back an editor view.

## Impact

- Tooling: CLI option, report model and text/JSON formatter.
- Compiler/mixin expander: instrumentation hooks for rules, loops and placeholders.
- LSP: optional follow-up command to open the report for a selected mixin.
- Tests: rule choice, loop values, placeholder rendering, error positions and JSON shape.

## Open Questions

- Should the report include all candidate rules by default or only with a verbose flag?
- How should very large expansions be filtered or truncated?
