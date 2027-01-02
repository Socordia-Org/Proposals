# Implement With Type Range

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-28

## Summary

Add `implement <Target> with <TypeRange> { ... }`, which applies one block to a fixed target once for each type of a range, with `SELF` standing for that type. This replaces the form `implement i8..i32 { ... }`, where `SELF` stands for the range type and the target varies.

## Motivation

The documented range form `implement u8..u64, string { ... }` is parsed, but the compiler does not expand it. A probe with `implement i8..i32 { func Twice() -> SELF { ... } }` fails with `Type 'RangeTypeName' not found`.

The form also fits extension operators poorly. An operator is found by its operand types, so the block should live on the type that owns the operator. For `BigInteger` with the integer types, that is `BigInteger`, not one holder per integer type. Today `Extensions/BigInteger.scs` lists every overload by hand, and the generator in `tools/` writes that list from a table.

## Example Usage

```sc
import System.Numerics;

implement BigInteger with i8..i64 {
    operator func add(lhs: BigInteger, rhs: SELF) -> BigInteger
    {
        return lhs + BigInteger::new(rhs);
    }

    operator func add(lhs: SELF, rhs: BigInteger) -> BigInteger
    {
        return BigInteger::new(lhs) + rhs;
    }

    operator func sub(lhs: BigInteger, rhs: SELF) -> BigInteger
    {
        return lhs - BigInteger::new(rhs);
    }

    operator func sub(lhs: SELF, rhs: BigInteger) -> BigInteger
    {
        return BigInteger::new(lhs) - rhs;
    }

    operator func mul(lhs: BigInteger, rhs: SELF) -> BigInteger
    {
        return lhs * BigInteger::new(rhs);
    }

    operator func mul(lhs: SELF, rhs: BigInteger) -> BigInteger
    {
        return BigInteger::new(lhs) * rhs;
    }

    operator func div(lhs: BigInteger, rhs: SELF) -> BigInteger
    {
        return lhs / BigInteger::new(rhs);
    }

    operator func div(lhs: SELF, rhs: BigInteger) -> BigInteger
    {
        return BigInteger::new(lhs) / rhs;
    }

    operator func equality(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs == BigInteger::new(rhs);
    }

    operator func equality(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) == rhs;
    }

    operator func inequality(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs != BigInteger::new(rhs);
    }

    operator func inequality(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) != rhs;
    }

    operator func less_than(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs < BigInteger::new(rhs);
    }

    operator func less_than(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) < rhs;
    }

    operator func greater_than(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs > BigInteger::new(rhs);
    }

    operator func greater_than(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) > rhs;
    }

    operator func less_equal(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs <= BigInteger::new(rhs);
    }

    operator func less_equal(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) <= rhs;
    }

    operator func greater_equal(lhs: BigInteger, rhs: SELF) -> bool
    {
        return lhs >= BigInteger::new(rhs);
    }

    operator func greater_equal(lhs: SELF, rhs: BigInteger) -> bool
    {
        return BigInteger::new(lhs) >= rhs;
    }
}
```

The block is compiled once for each of `i8`, `i16`, `i32` and `i64`. In each copy `SELF` is that type, so `rhs: SELF` becomes `rhs: i8` in the first copy and `rhs: i16` in the second. The same operators are written out by hand for each type in [BigInteger.scs](C:/Users/chris/OneDrive/Desktop/Soccordia/Socordia/src/Socordia.Base/Extensions/BigInteger.scs) today.

## Definition

```sc
implement <Target> with <TypeItems> <functionBlock>

<TypeItems> ::= <TypeItem> ( "," <TypeItem> )*
<TypeItem>  ::= <typename> | <typename> ".." <typename>
```

- `<Target>` is a single type name, as in `implement BigInteger`.
- `<TypeItems>` is a comma-separated list. An item is either one type name or a range `a..b`, so a list may mix both, for example `i8..i32, string`.
- `SELF` in the block is the current type of the item. It is not the target.
- The range `a..b` runs over the integer types in the order fixed in Behavior, from `a` to `b` inclusive.

## Behavior

- Each type in the range or list produces one copy of the block. In each copy `SELF` is that type, in signatures and in bodies. The copy is compiled from the original block, so names resolve as they do in that block.
- The target is the same in every copy. Operators and members are added to the target, as with `implement BigInteger { ... }` today.
- The integer order is `i8, i16, i32, i64, u8, u16, u32, u64`. A range `a..b` with `a` after `b` in this order is an error.
- A single type name is one copy of the block, with `SELF` set to that type. A list may mix single names and ranges, for example `implement BigInteger with i8..i32, string`, which gives copies for `i8`, `i16`, `i32` and `string`.
- The copies follow the order of the list. A type that appears twice, directly or through overlapping ranges, is an error on the second occurrence.
- `SELF` outside a range block keeps its meaning of the target type for mixins and `implement SELF`. The range does not change that.
- A signature that uses `SELF` differs between copies. A signature without `SELF` is the same in every copy, so the second copy declares a duplicate member, which is reported as an error on the block.
- Diagnostics:
  - `Range end 'x' comes before 'y' in the integer order.` for a reversed range.
  - `'<name>' is not an integer type in the range.` for an unknown name inside a range.
  - `Type '<name>' not found.` for an unknown single type name in the list.
  - A missing operator is not reported by this form. It is an error at the call site, as today.

## Alternatives

- **Keep `implement i8..i32 { ... }` and fix its expansion.** The range would then select the target, so each integer type would get its own holder. Operators would be found on the holder, not on `BigInteger`, which is the problem described in Motivation.
- **Keep the generator in `tools/`.** This works without compiler changes, but every integer type has to be listed by hand, and the list lives outside the language. The generator stays a fallback until this proposal is implemented.
- **A dedicated `extend <Target> with <TypeRange>` keyword.** `extension-mixins.md` rejected a second keyword for the same effect, so this proposal reuses `implement`. The keyword `with` already exists in the lexer (`TokenType.With`), so this proposal depends on how that keyword is used elsewhere.

## Impact

- Language: a new form of `implement` with `with`. Existing `implement <Target> { ... }` blocks are unchanged.
- Compiler: `ImplementationDeclarationParser` reads the `with` clause, and `CollectImplementationsListener` expands the block per type. `Mappings.Functions` keeps one method per function node. The further methods of a copy go to `Mappings.FunctionCopies`, each with its `SELF` type in `Mappings.SelfTypes`.
- Compiler: `SELF` is resolved through a type context per copy (`Mappings.CurrentSelf`), not by rewriting the syntax tree. The lookup applies in signatures and in bodies alike.
- LSP: after `with`, after a comma in its clause and after `..`, type names are proposed. After `..` only the integer types are proposed. Hover and go-to-definition for `SELF` show the type of the copy.
- Standard library: `Extensions/BigInteger.scs` is rewritten with the range form and the generator in `tools/` is removed.
- Unsigned types (`u8` to `u64`) stay blocked by the missing zero-extension in Cilica, as in `base-integer-operators.md`.
- Tests:
  - a fixture with `implement BigInteger with i8..i64` that calls one operator per type,
  - a reversed range and an unknown type name, each with its diagnostic,
  - a check that `SELF` inside a body is the copy's type and not the target,
  - a check that the holder gets one overload per type, and that a call with an `i16` operand reaches the `i16` copy.

## Open Questions

- Records (`records-and-with.md`) use `with` after an expression, this form uses it after an implement target. The grammar does not conflict, but both must parse once records are implemented.
- Should the documented comma list `implement u8..u64, string { ... }` in `learn/src/extended/oop/classes.md` be replaced by this form, or kept for the old range form?
- Is the integer order `i8, i16, i32, i64, u8, u16, u32, u64` the right order for ranges, or should ranges be limited to one signedness?
