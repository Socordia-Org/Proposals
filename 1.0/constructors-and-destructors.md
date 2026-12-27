# Constructors And Destructors

Status: Accepted\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

`constructor`, `destructor` and `finalizer` declare the object lifecycle members. `Type::new(...)` creates an instance through the matching constructor.

## Motivation

Object creation and cleanup need explicit members, and the call syntax should be the same for every type.

## Example Usage

```sc
class Pipe {
    let Name: string;

    constructor(name: string) {
        self.Name = name;
    }

    destructor() {
        // release resources
    }
}

let pipe = Pipe::new("main");
```

## Definition

```sc
constructor(<parameters>) { <body> }
destructor() { <body> }
finalizer() { <body> }
```

## Behavior

- A constructor is emitted as `.ctor`.
- A destructor is an ordinary callable method named `dtor`.
- A finalizer overrides `Finalize`.
- `Type::new(...)` creates an instance through the constructor that matches the arguments.
- `Type::Member(...)` calls a static member on the type.

## Alternatives

Use C#-style `new` expressions. The `Type::new(...)` form keeps one call shape for all types, including generic ones.

## Impact

- Compatibility: `Type::new` was available before.
- Compiler: `CommonIR.GenerateCtor` and `CallExpressionListener`.
- LSP: constructors appear in completion.
- Tests: `ConstructorDestructorTests` and `ConstructionTests`.

## Open Questions

- A struct with two constructors is not yet resolved by `Type::new(...)` in every case.
