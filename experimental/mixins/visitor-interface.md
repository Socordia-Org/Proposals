# Visitor Interface Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Add a BaseLib mixin that generates the `Visit` methods a visitor interface needs, one per listed node type. It complements `VisitorDispatch`, which generates `Accept` on the node types.

## Motivation

A visitor interface repeats one `Visit` overload for every node type. When a node type is added, the interface and every implementation must change in the same way. A mixin can declare the overloads once from a list of node types.

## Example Usage

```sc
import Socordia.Base.Mixins;

interface IMyVisitor includes Visitor<Literal, Call, Expr> {
}

// Generated:
//   func Visit(node: Literal) -> none;
//   func Visit(node: Call) -> none;
//   func Visit(node: Expr) -> none;
```

## Definition

```sc
interface <type> includes Visitor<<node-type>, ...>(result: <type> = none, fallback: <bool> = false) { ... }
```

The mixin applies only to interfaces. Every type argument is a node type; the generated method names are `Visit`.

## Behavior

- Generate one abstract `Visit(node: <node-type>)` member per type argument, in the order written.
- `result` is the return type of every generated member. Without it they return nothing. It matches the result type of
  `VisitorDispatch`.
- `fallback: true` also generates `Visit(node: obj)`.
- A `Visit` the interface declares itself replaces the generated member with the same parameter type, whatever it returns.
- A repeated type argument, and use on a class, struct, enum or union, are compile-time errors.
- No implementations are generated. Each implementing type must provide every overload, and a missing one is reported.
- Generated overloads share the name `Visit`, so overload resolution selects the node type at each call site, as
  `VisitorDispatch` requires.
## Alternatives

- Declare the `Visit` overloads by hand. This is explicit but duplicates the list of node types in each visitor interface.
- Use a generic `Visit<T>(node: T)` method. This loses the exact per-type overloads that `VisitorDispatch` depends on.

## Impact

- BaseLib: the interface-only mixin `Visitor`. No effect on existing interfaces.
- Compiler: an interface with overloads of one name can be implemented, and its members may name types declared further down.
- LSP: the generated members are completed on a receiver of the interface, and the interface-only restriction is reported.
- SDK: no change.
- Tests: `VisitorInterfaceMixinTests` in the compiler, `VisitorMixinTests` in the LSP.
## Open Questions

- None.

## Resolved Questions

- The result type is available in this version, as the mixin argument `result`.
- The fallback `Visit(node: obj)` is generated when the argument `fallback` is set.
- A `Visit` declared on the interface wins over the generated one of the same parameter type, as members of a type do for
  other mixins.
