# Immutable Structs And Members

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

Structs and their instance storage are immutable by default, and the existing `mut` keyword opts a declaration into mutability. No `readonly` keyword is added.

## Motivation

Immutability is the default throughout Socordia: a `let` binding cannot be reassigned unless it is written as `let mut`, and a primary constructor parameter generates a read-only property unless it is written as `mut`. Structs and fields do not follow this rule yet. A struct can be changed from every member, and a `let` field is not enforced as read-only.

An opt-out with `mut` fits the rest of the language. It keeps the common case short and makes every mutable declaration visible in the source. A `readonly` keyword would use the opposite default and require marking the safe case everywhere.

## Example Usage

```sc
struct Point(x: i32, y: i32)
{
    func sum() -> i32 { return self.x + self.y; }
}

mut struct Counter
{
    let mut Count: i32;

    func current() -> i32 { return self.Count; }
    mut func increment() { self.Count = self.Count + 1; }

    prop value: i32
    {
        get { return self.Count; }
        set { self.Count = value; }
    }
}
```

## Definition

```sc
struct <Name>(<fields>) { <members> }
mut struct <Name>(<fields>) { <members> }

let [mut] <field>: <type>;
mut <primary constructor parameter>: <type>;

func <name>(<parameters>) -> <type> { <body> }
mut func <name>(<parameters>) -> <type> { <body> }

get { <body> }
mut get { <body> }
```

## Behavior

- No `readonly` keyword is introduced. `mut` is the existing keyword that already marks mutable local bindings, destructuring bindings, function parameters and primary constructor parameters.
- A plain `struct` is immutable. Its instance storage can be written only during construction; it has no `let mut` fields, no mutable primary constructor parameters, no setters and no `mut` members.
- A `mut struct` allows mutable instance storage. Every field, primary constructor parameter and member inside it is still immutable unless it is explicitly marked with `mut`.
- An instance field is read-only by default. `let mut` on the field opts into writes after construction. This field rule applies to fields of both structs and classes.
- An instance method and a property or indexer getter are non-mutating by default and cannot write `self`. `mut func` and `mut get` opt into a mutable receiver and are valid only inside a `mut struct`.
- A property or indexer setter is valid only inside a `mut struct`. It is the explicit opt-in to writing through mutation on the receiver. Classes keep their existing setter behavior.
- Inside a non-mutating member, `self` cannot be replaced or mutated directly or through nested value-type fields. A write through `self`, calling a `mut` member on `self`, or passing `self` storage to an `out` parameter is rejected.
- A `mut` member requires a mutable receiver. A call on a read-only local binding, a read-only field, a temporary or an immutable struct value is rejected at the call expression.
- A local binding can still receive a new struct value if it is declared with `let mut`. Replacing the value through a mutable binding does not require the struct type itself to be `mut`.
- A function parameter is immutable unless it is declared with `mut`. A plain parameter cannot be reassigned, updated with a compound assignment or mutated as a value-type receiver. A `mut` parameter follows the same enforcement as a mutable local binding.
- The protection applies to the struct's own storage, not to objects behind reference fields.
- No silent defensive copies are generated for Socordia code. A deliberate mutation can happen on an explicit local copy.
- `mut` on a static member, class member, constructor or setter is an error at the keyword. Using `let mut`, a mutable primary constructor parameter, a `mut` member or a setter in a plain immutable `struct` is an error at the keyword or declaration that opts in.
- The .NET metadata is read and written: an immutable struct maps to readonly metadata (`IsReadOnlyAttribute` and `initonly` fields), while `mut struct`, `let mut` fields and `mut` members omit the corresponding readonly metadata. Imported structs with readonly metadata are treated as immutable receivers.
- Mixins can inspect mutability at compile time: `$isMutable()` checks the target type, `$isMutable(kind, name)` checks a member, and bare `$isMutable` inside a member loop is the current member's flag.

## Alternatives

**A `readonly` keyword with mutable structs by default.** This is the previous design. It requires marking the common immutable case and contradicts the immutable-by-default rule for `let` bindings and primary constructor parameters.

**Implicitly mutable struct members.** Every member could write `self` without a marker. This hides which calls change a value and prevents the compiler from rejecting accidental writes.

**Defensive copies generated by the compiler.** They hide the cost and make mutation silently ineffective. A caller who wants a mutable copy can declare one explicitly.

## Impact

- Compatibility: existing structs and fields that are written after construction must add `mut` to the struct, the field, the parameter, the member or the receiver binding as appropriate. Existing `let mut` locals and primary constructor parameters keep their meaning.
- Compiler: fields must emit `initonly` when not marked `mut`, struct types must emit readonly metadata when immutable, member signatures must carry receiver mutability, and assignment and call analysis must enforce the rules for fields, `self`, `mut` members and `mut` parameters.
- LSP: completion and highlighting for `mut struct`, `mut func`, `mut get` and `mut` fields, with diagnostics at the keyword or expression that violates the rules.
- Tests: construction, reads and calls without a defensive copy, mutation through each `mut` opt-in, caller rejection of a `mut` member on an immutable receiver, forbidden `self` writes in non-mutating members, and C# interop in both directions for readonly metadata.

## Open Questions

- How do `mut struct` and `mut` members interact with `ref struct` declarations in a later stage?
