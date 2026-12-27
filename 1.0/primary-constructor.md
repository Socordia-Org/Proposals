# Primary Constructor

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A class or struct can declare its constructor parameters in its header, as in C#. Each parameter becomes a property and the matching constructor is generated.

## Motivation

Most small types only store constructor arguments. The primary constructor removes that boilerplate.

## Example Usage

```sc
class Person(name: string, age: i32);

let p = Person::new("Ada", 36);
```

## Definition

```sc
class <Name>(<parameter>: <type>, ...) { <members> }
struct <Name>(<parameter>: <type>, ...) { <members> }
```

## Behavior

- Each parameter becomes a property, set privately by the constructor.
- `mut` on a parameter makes its property writable.
- The generated `.ctor` takes the parameters in declaration order.
- A mixin `$init` without an explicit parameter header adopts the primary constructor parameters and replaces the generated `.ctor`; an explicit `$init(header)` keeps that header and the primary constructor is still generated.
- The same form works on a struct.

## Alternatives

Explicit constructors only. This keeps every type verbose.

## Impact

- Compatibility: a class without a primary constructor is unchanged.
- Compiler: `PrimaryConstructorStage`.
- LSP: the parameters appear as properties.
- Tests: `PrimaryConstructorTests`.

## Open Questions

- Default values for primary constructor parameters are not yet specified.
