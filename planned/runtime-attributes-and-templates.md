# Runtime Attributes And Templates Consolidation

Status: In Progress\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Consolidate runtime attribute and template types, document their APIs and cover them with tests.

## Motivation

Runtime attributes and template support grew alongside mixin and macro features. Duplicated or undocumented helper shapes make it harder to use them from generated code and library extensions.

## Example Usage

```sc
let template = <Template>.FromType(<type>);
let attribute = template.GetAttribute(<name>);
```

## Definition

```sc
public class <RuntimeAttribute> : Attribute { ... }
public class <Template> { ... }
```

## Behavior

- Attribute metadata reading and template construction share one documented runtime API.
- Existing mixin templates (`Describe()`), macro library attributes and unit measure attributes use the consolidated types.
- Public APIs have XML documentation and stable names; internal helpers are marked internal.
- Equality, caching and lookup behavior for templates and attributes is specified by tests.
- Generated code depending on the old helper names continues to work or is migrated with the compiler.
- Runtime type shapes stay compatible with C# and reflection consumers.

## Alternatives

Leave separate helper families and document each independently. Consolidation removes accidental differences and simplifies future tooling.

## Impact

- Standard Library: runtime attributes, template helpers and API docs.
- Compiler: generated references to the consolidated runtime types.
- LSP/tests: reflection visibility, template lookup and attribute value tests.

## Open Questions

- Which APIs are considered public compatibility surface?
- Should template caching be explicit or automatic?
