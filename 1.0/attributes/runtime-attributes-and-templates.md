# Runtime Attributes And Templates Consolidation

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Runtime attribute and template shapes are implemented across reflection metadata and mixin libraries, but the proposal remains
open until the consolidated public lookup API and compatibility contract are finalized.

## Motivation

Runtime attributes and template support grew alongside mixin and macro features. Duplicated or undocumented helper shapes make it harder to use them from generated code and library extensions.

## Example Usage

```sc
let template = RuntimeTemplate.FromType(typeof(Type));
let attribute = RuntimeAttribute.Find(typeof(Type), "MixinAttribute");
```

## Definition

```sc
public static class RuntimeTemplate
{
    public static MixinTemplate? FromType(Type type);
    public static IReadOnlyList<MixinTemplate> FromAssembly(Assembly assembly);
    public static MixinTemplate? Find(Assembly assembly, string name);
}

public sealed class RuntimeAttribute
{
    public static RuntimeAttribute? Find(Type type, string name);
    public static RuntimeAttribute? Find(MemberInfo member, string name);
}
```

## Behavior

- Attribute metadata reading and template construction share the existing runtime compiler-service namespaces and reflection types.
- Existing mixin templates (`Describe()`), macro library attributes and unit measure attributes use the consolidated types.
- Public APIs have XML documentation and stable names; internal helpers are marked internal.
- Equality, caching and lookup behavior for templates and attributes is specified by tests.
- Generated code depending on the old helper names continues to work or is migrated with the compiler.
- Runtime type shapes stay compatible with C# and reflection consumers.
- A public `FromType`/`GetAttribute`-style lookup API is not yet implemented and is the remaining public consolidation surface.

## Alternatives

Leave separate helper families and document each independently. Consolidation removes accidental differences and simplifies future tooling.

## Impact

- Standard Library: runtime attributes, template helpers and API docs.
- Compiler: generated references to the consolidated runtime types.
- LSP/tests: reflection visibility, template lookup and attribute value tests.

## Open Questions

- Which APIs are considered public compatibility surface?
- Should template caching be explicit or automatic?
