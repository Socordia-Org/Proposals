# Records And With Expressions

Status: Discussion\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Add record declarations and `with` copy expressions, reusing the existing primary constructor support.

## Motivation

Immutable value-heavy types need repeated equality, hash, string and copy code. Records make the data contract explicit while `with` lets callers update selected members without rebuilding the whole value.

## Example Usage

```sc
public record Person(string Name, i32 Age);

let older = person with { Age = person.Age + 1 };
```

## Definition

```sc
public record <Name>(<parameter>: <Type>, ...);
<expression> with { <Member> = <value>, ... }
```

## Behavior

- Record primary constructor parameters define the record data members and their initialization order.
- Records synthesize value equality, hashing and a readable string representation from their primary parameters.
- `with` creates a copy, applies the listed member assignments once and leaves the original unchanged.
- Unknown or non-assignable members in a `with` block are compile-time errors.
- Nested mutable objects are copied by reference; records do not imply deep cloning.
- Record declarations lower to ordinary classes or structs so reflection and existing C# consumers see normal types.

## Alternatives

Manual classes with equality helpers, or tuple types. Records preserve names, methods and hierarchy while reducing boilerplate.

## Impact

- Compiler: declaration binding, synthesized members, copy lowering and metadata.
- LSP: record syntax, member completion in `with` blocks and hover on synthesized members.
- Tests: equality, hashing, inheritance, mutation isolation, `with` updates and reflection shape.

## Open Questions

- Are records reference types by default, with `record struct` added later?
- Should records support non-positional body members in the first version?

# Discussion

A new record type is rejected, a combined mixin can already do this, as seen in the base library. A with expression that calls the copy ctor should be enough so any type providing a copy ctor can benefit from the feature. A type can also get the copy ctor by a mixin.
