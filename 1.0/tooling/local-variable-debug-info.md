# Local Variable Debug Information in Portable PDBs

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-30

## Summary

Cilica previously wrote sequence points into the Portable PDB but no local variables, so debuggers could not show named
locals. The compiler worked around this with a post-processing step, `PortablePdbLocals`, which rebuilt the PDB after
saving. Cilica [PR #21](https://github.com/hez2010/Cilica/pull/21) (fixes [Cilica #19](https://github.com/hez2010/Cilica/issues/19))
ships in `Cilica.Core 0.21.0-preview` and writes `LocalScope` and `LocalVariable` rows when `MethodDebugSymbols.LocalScopes`
is populated. This proposal removes `PortablePdbLocals` and feeds `LocalScopes` directly through Cilica.

## Motivation

The compiler's `SaveModuleStage` saves the module and then calls `PortablePdbLocals.Extend`, which:

- reads the saved PDB and the assembly,
- copies the documents and sequence points,
- adds `LocalScope` and `LocalVariable` rows for source-named locals,
- writes the PDB again.

netcoredbg derives the Locals scope from these rows. Without them, a debugger stopped in a method shows no local
variables. The workaround duplicates logic that belongs in the code generator, and it has to be kept in step with
every change to the PDB format.

## Example Usage

```sc
func main() {
    let total = 0;
    for i in 1..=3 {
        total = total + i;
    }
    print(total);
}
```

With debug symbols enabled (`--debug`), a debugger stopped inside `main` shows `total` and `i` in the Locals window.
The user does not change any code; only the compiler output changes.

## Definition

No new syntax. The change is internal to the save step:

```text
// Before
Module.Save(outputPath, debugSymbols);
if (debugSymbols) PortablePdbLocals.Extend(context, outputPath);

// After
DebugLocations.AttachLocalScopes(method); // populates MethodDebugSymbols.LocalScopes before saving
Module.Save(outputPath, debugSymbols);    // Cilica writes LocalScope and LocalVariable rows itself
```

- `PortablePdbLocals.cs` is deleted.
- The `PortablePdbLocals.Extend` call in `SaveModuleStage.cs` is deleted.
- `DebugLocations.AttachLocalScopes` populates `MethodDebugSymbols.LocalScopes` after code generation for functions,
  iterators, conversion methods and block lambdas.
- `Cilica.Core` is already on `0.21.0-preview`, which includes PR #21.

## Behavior

- Source-named locals appear in the Portable PDB with their names, slot indices and attributes.
- Local scopes are written in metadata order and reference the local signature of each method.
- Cleared debug symbols do not reload stale scopes after code generation (as stated in PR #21).
- Output without `--debug` is unchanged.

## Alternatives

- Keep `PortablePdbLocals` and maintain it in the compiler. Rejected: it rebuilds the PDB after the fact, duplicates
  metadata handling, and breaks when the PDB format changes.
- Write the local rows from Socordia directly through the Cilica API before saving. Possible, but it would duplicate
  the work that PR #21 already does upstream.

## Impact

- Compatibility: debug output gains local variable rows. Release builds are not affected.
- Compiler: remove `SocordiaC/Compilation/PortablePdbLocals.cs` and its call in `SaveModuleStage.cs`. Raise the Cilica
  version.
- LSP and SDK: no language change. The SDK build output changes for debug builds only.
- Tests needed: the existing `CompilerCompatibility.Tests/DebugSymbolsTests.cs` must still pass with Cilica's output.
  Add a test that a named local is visible in the Portable PDB without the workaround.

## Open Questions

- Resolved: `Cilica.Core 0.21.0-preview` includes PR #21 (merge commit `6438775`).
- Resolved: Cilica writes whatever `LocalScopes` are supplied on `MethodDebugSymbols`, so `DebugLocations.AttachLocalScopes`
  is called for functions, iterator `MoveNext`, conversion methods, and block lambdas.
- Resolved: all existing `DebugSymbolsTests` pass unchanged, and `DebugBuild_NestedBlockAndLambda_WriteNamedLocals`
  covers nested blocks and block lambdas.
