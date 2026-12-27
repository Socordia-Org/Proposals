# Compiler Metrics

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add optional compiler performance metrics that can be enabled only in debug-mode compiler builds.

## Motivation

Performance improvements need comparable measurements for parsing, analysis, lowering and emission. Ad hoc timing changes alter the code under test; built-in metrics make regressions visible consistently.

## Example Usage

```sh
socordiac Program.scs --metrics --metrics-output build/metrics.json
```

## Definition

```sh
socordiac <sources> --metrics [--metrics-output <path>]
```

## Behavior

- Metrics are compiled in and available only in debug-mode compiler builds; release builds ignore or reject the option with a clear message.
- Each compilation phase reports elapsed time, item counts (files, declarations, types, diagnostics) and cache hits where applicable.
- Metrics are emitted as text to standard output or as JSON to the requested file; normal compiler output and binaries are unchanged.
- With metrics disabled, no timing or allocation overhead is introduced on the hot path.
- Reports never include source text or secrets; paths are emitted as provided or normalized.
- Repeated builds produce the same report structure, allowing tests and simple comparisons.

## Alternatives

External profilers or temporary stopwatch logging. Built-in metrics give stable per-phase numbers in normal compiler test runs.

## Impact

- Compiler: instrumentation hooks and phase names.
- Tooling: CLI option and JSON/text formatter.
- Tests: debug-only gating, report shape, disabled zero-overhead path and metric values for a small fixture.

## Open Questions

- Which counts are most useful for comparing incremental builds?
- Should metrics be exposed via an environment variable as well as CLI flags?
