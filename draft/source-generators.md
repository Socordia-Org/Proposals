# Source Generators

Status: Draft\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add compile-time source generation through attribute-driven generator assemblies, independent of macros and mixins.

## Motivation

Macros expand at the call site and mixins generate members into an existing type, but some features need to inspect declarations and emit new source files before validation. Source generators cover scenarios such as serialization for marked types.

## Example Usage

```sc
@Serializable
public class Config {
    public prop Name: string { get; set; }
}
```

## Definition

```sc
public interface ISourceGenerator {
    func Execute(<context: GeneratorContext>);
}
```

## Behavior

- A generator assembly exposes an `ISourceGenerator` implementation analogous to `IDiagnosticAnalyzer` and is loaded through a project item or NuGet package.
- `Driver.Compile` runs generators before `ValidationStage`, after mixin expansion and lowering where needed.
- Generators receive compilation declarations and attributes, and produce source files with stable logical paths.
- Generated files participate in diagnostics and `DebugLocations`, so errors point into generated source.
- Generator failures are compiler diagnostics and do not crash the build.
- Generated sources do not recursively trigger the same generator unless explicitly allowed.
- A first sample generator such as `@Serializable` demonstrates the contract and is tested across an assembly boundary.

## Alternatives

Extend macros or mixins for generation. Generators have a separate contract because they inspect whole declarations and produce files rather than expanding syntax locally.

## Impact

- Compiler: generator loading, execution phase, generated-file mapping and diagnostics.
- SDK: project/NuGet item handling for generator assemblies.
- LSP: generated declarations in completion, navigation and diagnostics.
- Tests: assembly-boundary generator, `@Serializable` sample, failure diagnostics and generated-file locations.

## Open Questions

- Should generators run in a deterministic order and can one generator inspect another's output?
- What API surface is available to generators at the chosen compilation phase?
