# Base XML And JSON Macros

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Provide opt-in `#xml` and `#json` macros in the module `Socordia.Base.Macros.Dsl`, sharing the block-input infrastructure from the XML tutorial.

## Motivation

XML and JSON trees are common configuration formats, but explicit DOM or `JsonObject` construction is noisy. A library module can offer concise syntax without adding XML or JSON special cases to the compiler.

## Example Usage

```sc
import Socordia.Base.Macros.Dsl;

let config = #json {
    general {
        autoUpdate = true;
        titlePrefix = "Sample - ";
        ports = [80, 443];
    }
};
```

## Definition

```sc
#xml { <xml-block> } : System.Xml.XmlDocument
#json { <json-block> } : System.Text.Json.Nodes.JsonObject
```

## Behavior

- The module is not imported automatically; explicit imports resolve macros from referenced assemblies.
- `#xml` follows the tutorial contract: one root element, nested elements, text via `name = expression;`, no attributes or namespaces.
- `#json`: `name { ... }` creates a nested object, `name = expression;` adds a JSON value, and duplicate keys report at the second entry.
- Accepted JSON values are strings, numbers, booleans, `none` as JSON `null`, and one-dimensional arrays of supported values.
- Values are evaluated once in source order; strings are never implicitly parsed as JSON and CLR objects are never serialized automatically.
- Invalid entries report at the offending block entry; files without the explicit import do not see the macros.

## Alternatives

Built-in compiler support for XML and JSON literals, or runtime-only builder APIs. The opt-in library keeps the language small and avoids automatic serialization rules.

## Impact

- Standard Library: new `Socordia.Base.Macros.Dsl` module and shared block patterns.
- Compiler/SDK: macro resolution and packaging for referenced assemblies.
- LSP: completion and import-aware macro discovery with and without the import.
- Tests: result types, escaping, typed JSON values, arrays, duplicate keys and assembly-boundary imports.

## Open Questions

- Which numeric CLR types map to JSON numbers?
- Should nested JSON arrays be accepted in the first version?
