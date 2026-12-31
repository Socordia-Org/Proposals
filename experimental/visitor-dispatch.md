# VisitorDispatch Mixin

Status: Implemented\
Area: Standard Library\
Author: Socordia Maintainers\
Date: 2026-12-31

## Summary

Generate the double-dispatch entry point of the Visitor pattern.

## Motivation

Syntax nodes otherwise repeat an Accept method that only calls the matching Visit overload.

## Example Usage

```sc
import Socordia.Base.Mixins;

class LiteralNode includes VisitorDispatch<Printer, string> { }
class CallNode includes VisitorDispatch<Printer, string> { }
class Marker includes VisitorDispatch<Printer> { }

class Printer { }

implement Printer {
    func Visit(node: LiteralNode) -> string { return "literal"; }
    func Visit(node: CallNode) -> string { return "call"; }
    func Visit(node: Marker) { print("marked"); }
}

func main() {
    let printer = Printer::new();
    print(LiteralNode::new().Accept(printer)); // literal
    print(CallNode::new().Accept(printer));    // call
    Marker::new().Accept(printer);            // marked
}
```

### Additional Example

A visitor can provide a general `Visit(node: obj)` overload. If no more specific overload applies, `Accept` can call that general overload.

```sc
import Socordia.Base.Mixins;

class UnknownNode includes VisitorDispatch<FallbackPrinter, string> { }
class FallbackPrinter { }

implement FallbackPrinter {
    func Visit(node: obj) -> string { return "unknown"; }
}

func main() {
    let printer = FallbackPrinter::new();
    print(UnknownNode::new().Accept(printer)); // unknown
}
```

## Definition

```sc
class <type> includes VisitorDispatch<TVisitor> { ... }
class <type> includes VisitorDispatch<TVisitor, TResult> { ... }
```

The BaseLib mixin targets classes and generates `Accept(visitor: TVisitor) -> TResult`. Omitting `TResult` defaults to `none`.

## Behavior

- `Accept` calls `visitor.Visit(self)` using ordinary overload resolution. A matching concrete overload takes precedence over a compatible general overload. Missing or inaccessible members are diagnosed by the ordinary compiler checks.
- The `none` form calls `Visit` for its effect. The result-returning form returns the value of `Visit` using the usual return-type rules.

## Alternatives

Write each Accept method explicitly.

## Impact

- BaseLib: opt-in mixin; existing types are unaffected.
- Compiler and SDK: uses existing mixin expansion and overload resolution without compiler special cases or new SDK settings.
- Tests: expansion from a referenced assembly, both return forms, overload selection and fallback, and diagnostics for missing or inaccessible members.

## Open Questions

- None for the class-only implementation.
