# Variadic Mixin Type Parameters

Status: Implemented\
Area: Compiler\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Allow a mixin to take any number of type arguments through one variadic type parameter, so `Visitor<Literal, Call, Expr>` can name every node type in one `includes` clause.

## Motivation

A mixin has a fixed number of type parameters. `VisitorDispatch<TVisitor, TResult>` works because its arity is fixed. A visitor interface needs one `Visit` overload per node type, and the number of node types differs between visitors. Today that means one mixin per arity, or hand-written overloads.

## Example Usage

```sc
import Socordia.Base.Mixins;

interface IMyVisitor includes Visitor<Literal, Call, Expr> {
}
```

## Definition

```sc
mixin <name><params...> for <kind> { ... }
// A variadic type parameter is written as <params...> in the declaration.
// An include writes any number of type arguments for it.
```

## Behavior

- A mixin declares at most one variadic type parameter, and it must be the last one. Any type parameter before it keeps its fixed position.
- An include without arguments for the variadic parameter gives it an empty list. The template loop then produces nothing for it.
- The template loops over the variadic list with `$types { ... }`, as `$fields { ... }` does for fields. Each argument is one iteration, in written order. The separator in `$types(<separator>) { ... }` is optional and stands between iterations.
- Reject a second variadic parameter, a variadic parameter that is not last, and a variadic parameter with a default value, using compile-time errors at the mixin declaration.
- Do not change the behavior of mixins with fixed type parameters.

## Alternatives

- Keep one mixin per arity, such as `Visitor2`, `Visitor3`, and so on. This needs no compiler change but multiplies the mixin declarations.
- Declare the `Visit` overloads by hand in each interface. This duplicates the node type list.

## Impact

- Compiler: the parser for mixin type parameters, the argument-count check in mixin expansion, and the template renderer that substitutes a list. Every change is general to mixins, with no special case for the visitor.
- BaseLib: `Visitor` becomes a variadic mixin for interfaces; `VisitorDispatch` is unchanged.
- LSP: completion and hover must show every argument of the variadic list.
- Tests: zero, one, and several arguments; a variadic parameter that is not last; a second variadic parameter; and a variadic default.

## Open Questions

- Decided: the variadic parameter is written `...T`, a prefix on the last type parameter.
- Not in this version: `$types` does not expose an index of the current argument. A later version can add it.
- Not tested: a `$types` loop nested inside another `$types` loop. The renderer's literal path is not covered by the tests.
