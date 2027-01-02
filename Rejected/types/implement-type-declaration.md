# Type Declaration In Implement Blocks

Status: Rejected\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Decision

Rejected on 2026-12-30. Socordia will not add `implement class` and `implement struct` declarations. Methods are already allowed in type bodies, so the existing empty declaration followed by an `implement` block covers the same need without a second declaration form.

## Summary

Allow `class` and `struct` declarations directly after `implement`, making the block the complete type declaration instead of requiring an empty declaration first.

## Motivation

Utility types currently need an empty class or struct declaration followed by an `implement` block. Inline declaration keeps the type header and members together while `implement <Type>` remains the extension form.

## Example Usage

```sc
public implement class Counter {
    let value: i32;

    func Increment() {
        value++;
    }
}

implement struct Point {
    let x: i32;
    let y: i32;
}
```

## Definition

```sc
<modifiers> implement class <Name><<TypeParameters>>(<parameters>) : <bases> { <members> }
<modifiers> implement struct <Name><<TypeParameters>> { <members> }
```

## Behavior

- The header matches a normal class or struct declaration with `implement` before `class`/`struct`; modifiers precede `implement`.
- Type parameters, primary constructors, base classes, interfaces, `includes`, `where` constraints and all normal members including fields are allowed.
- The type must be a single local simple name; type ranges, qualified names, foreign targets, mixin bodies and `implement SELF` are rejected.
- The form always declares a new type; an existing declaration or referenced-assembly type with the same name is an error.
- Further ordinary `implement <Type>` blocks may extend the declared type.
- `implement <Type>` without `class`/`struct` keeps its existing behavior; `Box<T>` after `implement class` declares a type parameter.
- The parser reuses the normal type-declaration parser and the node is treated as a regular type declaration for analysis and emission.
- The declared type is visible to C# and reflection like any other class or struct.

## Alternatives

Attribute-based markers such as `@ImplementClass` or a separate declaration keyword. Reusing `class`/`struct` keeps the grammar and metadata model consistent.

## Impact

- Compiler: parser routing, declaration collection, analyzer handling and ordinary emission.
- LSP: highlighting, hover, go-to-definition and completion after `implement`.
- Tests: inline class/struct with fields, constructors, destructor, generics, primary constructor and bases; errors for duplicates/ranges/mixins; follow-up implement blocks; unchanged existing fixtures.

## Open Questions

- Should interfaces or enums be allowed after `implement` later?
- How should duplicate-name diagnostics choose the primary location?
