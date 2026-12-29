# Compiler Server And Incremental Compilation

Status: Draft\
Area: Tooling\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Run a persistent compiler server that caches per-file syntax and analysis results, and reuse that cache in build tasks and the LSP.

## Motivation

Builds recompile every source file even when one file changes, and the editor parses documents separately from the compiler. Incremental compilation reduces repeated work for both IDE sessions and quick rebuilds.

## Example Usage

```sc
// Build task communicates with the compiler server through the existing compile protocol.
let result = compilerServer.Compile(project, changedFiles);
```

## Definition

```sc
<CompileRequest> { project: <ProjectInfo>, changedFiles: [<path>] }
<CompileResponse> { diagnostics: [<Diagnostic>], outputs: [<path>] }
```

## Behavior

- The server keeps a cache keyed by file path, content hash, syntax tree and semantic dependencies.
- An unchanged project with one edited file reparses that file and recompiles affected dependents, not every source.
- `SocordiaBuildTask` may use the server when available and falls back to an in-process build when not.
- The LSP `DocumentParser` and compiler share syntax tree caches where the project model is identical.
- Analyzers run only for changed documents and their affected symbols.
- Cache entries are discarded on compiler version, options or referenced assembly changes.
- Protocol failures restart or bypass the server without producing stale output.

## Alternatives

Only LSP in-memory caching, or MSBuild-level output caching. A shared compiler server covers command-line build, IDE and tests with one cache model.

## Impact

- Tooling: server process, protocol and lifecycle management.
- Compiler: incremental dependency graph and cache invalidation.
- LSP: shared document parser and cached diagnostics.
- Tests: edit-one-file build avoids full recompilation; cache invalidation and fallback behavior.

## Open Questions

- Should the server be per solution, per user session or per build process?
- How is cache memory bounded for large projects?
