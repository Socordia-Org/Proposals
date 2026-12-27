# Module Initializers

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A free function carrying `@ModuleInitializer` runs once, before any other code of the module. The compiler emits the call into the module's type initializer.

## Motivation

Libraries sometimes need one-time setup, such as registering handlers, that must happen before any member is used.

## Example Usage

```sc
@ModuleInitializer
func setup() -> none {
    register();
}
```

## Definition

```sc
@ModuleInitializer
func <name>() -> none { <body> }
```

## Behavior

- Calls run in the order of declaration.
- The runtime runs the initializer exactly once.
- The function takes no parameters and returns nothing.
- An attribute on any other declaration is reported.
- The function carrying the attribute is not part of the public surface, so it needs no documentation comment.

## Alternatives

Static constructors on a type. These run lazily and cannot guarantee the order of module-level setup.

## Impact

- Compatibility: the attribute is new.
- Compiler: `CollectFunctionsListener.RegisterModuleInitializer` and `CompileFunctionsStage`.
- LSP: `MissingDocCommentTests` skips functions carrying the attribute.
- Tests: `ModuleInitializerTests` and `MissingDocCommentTests.ModuleInitializer_IsNotReported`.

## Open Questions

- Members of a type cannot yet be module initializers.
