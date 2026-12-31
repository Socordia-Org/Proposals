# Visitor Interface Mixin

Status: Draft\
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
interface <type> includes Visitor<<node-type>, ...> { ... }
```

The mixin applies only to interfaces. Every type argument is a node type; the generated method names are `Visit`.

## Behavior

- Generate one abstract `Visit(node: <node-type>)` member per type argument, in the order written, with no return value.
- Reject a type argument that is repeated, and reject use on a class, struct, enum, or union with a compile-time error.
- Do not generate implementations. Each implementing type must provide every generated overload, which the compiler reports as usual when one is missing.
- Generated overloads share the name `Visit`, so overload resolution selects the node type at each call site, as `VisitorDispatch` requires.

## Alternatives

- Declare the `Visit` overloads by hand. This is explicit but duplicates the list of node types in each visitor interface.
- Use a generic `Visit<T>(node: T)` method. This loses the exact per-type overloads that `VisitorDispatch` depends on.

## Impact

- BaseLib: new interface-only mixin. No effect on existing interfaces.
- Compiler and LSP: requires a mixin that generates bodyless interface members from type arguments. Verify that the generated members are discoverable and that the interface-only restriction is reported.
- SDK: no change.
- Tests: generated overloads for several node types, duplicate type arguments, rejection on a class, and a class implementing the interface without one overload.

## Open Questions

- Should a later version add a result type parameter so the generated methods return a value? should be availbale in this version
- Should the mixin also accept a fallback `Visit(node: obj)` member? yes, when an optional mixin argument is set
- How should the mixin behave when a user-declared `Visit` already exists on the interface?
