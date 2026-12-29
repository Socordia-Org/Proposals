# Base Library APIs

Status: Draft\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Expand `Socordia.Base` with JSON APIs, file I/O, test assertions and additional reusable mixins.

## Motivation

`Socordia.Base` mainly offers mixins today. Applications and tests need small, documented helpers for common data and file operations instead of repetitive interop code in every project.

## Example Usage

```sc
import Socordia.Base;

let doc = Json.Parse(text);
let content = File.ReadAllText(path);
Assert.Equal(expected, content);
```

## Definition

```sc
module Socordia.Base.<Area>;
<Type>.<Method>(<arguments>...): <ReturnType>
```

## Behavior

- JSON APIs provide parse/serialize helpers over `System.Text.Json` with explicit error results and no implicit reflection serialization.
- File I/O helpers wrap streams and paths with clear disposal and error behavior.
- Assertions are packaged for tests and report expected versus actual values clearly.
- Additional mixins follow the existing `Socordia.Base/Mixins/*.scs` pattern and do not add compiler special cases.
- APIs remain thin wrappers where a .NET API already defines the behavior.
- Public surface is documented and covered by unit tests.

## Alternatives

Keep all helpers in user projects or expose only the .NET types directly. Thin Base APIs provide discoverability and consistent error handling.

## Impact

- Standard Library: new Base modules and mixins.
- LSP: completion and docs for imported Base APIs.
- Tests: JSON round trips, file errors/disposal, assertion failures and mixin behavior.

## Open Questions

- Should JSON APIs use `Result<T>` once runtime support lands?
- Which additional mixins are in scope for the first version?
