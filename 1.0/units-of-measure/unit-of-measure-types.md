# Unit Of Measure Types

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-16

## Summary

A unit declares its own type with a raw value. Conversion rules between units make mixed arithmetic safe, and a unit of measure can be used as a parameter, a field and a return type.

## Motivation

Plain numbers do not say what they measure. Adding metres to seconds is a silent bug. Unit types make such mixing a compile-time error unless a rule says how to convert.

## Example Usage

```sc
unit m of f64;
unit cm of f64;

rules for m {
    to cm(x: unit m): unit cm { return x * 100; }
    from cm(x: unit cm): unit m { return x / 100; }
}

let length: unit m = 2.0<m>;
let other = 150.0<cm>;
let total = length + other;   // converted with the rule
```

## Definition

```sc
unit <name> of <base type>;
rules for <unit> {
    to <other>(<name>: unit <unit>): unit <other> { <body> }
    from <other>(<name>: unit <other>): unit <unit> { <body> }
}
```

## Behavior

- A unit is an own type with a raw field `value__`.
- Addition and subtraction of the same unit add the raw values.
- Mixed units convert through a rule, including transitively through an intermediate unit.
- Without a rule, addition and assignment are rejected.
- Scaling by a plain number keeps the unit.
- Casts with `as unit` convert to a named unit.
- Offsets and bounds are checked.
- A unit group can be used as a type and converts to its base unit.

## Alternatives

Plain numeric types with documentation. This does not prevent mixing units.

## Impact

- Compatibility: unit declarations are unchanged.
- Compiler: `UnitTypeFactory`, `Utils.TryConvertUnit` and the rule graph.
- LSP: units appear as types.
- Tests: `FeatureTests` and `DefaultImportTests` cover rules, transitive conversion and the missing-rule error.

## Open Questions

- Division of two units (`a / b`) does not yet produce a composed type.
