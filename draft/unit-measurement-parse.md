# Unit Of Measure Parsing

Status: Implemented\
Area: Language\
Author: Socordia Maintainers\
Date: 2026-12-27

## Summary

Generate parse symbols for unit-of-measure types, register units in a module initializer and add `Measurement::Parse` for text such as `"11 kg"`.

## Motivation

Units can be declared and composed, but parsing measured text requires manual lookup. Generated parse symbols and a central registry let runtime code parse values consistently, including units from referenced assemblies.

## Example Usage

```sc
let weight = Measurement::Parse("11 kg");
let typed: Measurement = weight;
```

## Definition

```sc
unit <UnitName> = <definition>;

// Generated for each unit type:
<UnitType>.ParseSymbol : string
// Registered through a module initializer:
Measurement.Register(<UnitType>.ParseSymbol, <UnitType>);

Measurement.Parse(<text: string>): Measurement
```

## Behavior

- Each declared or generated unit type exposes a parse symbol derived from its canonical unit name.
- A module initializer registers the unit and its symbol with `Measurement` before application code runs.
- `Measurement::Parse` parses number, optional whitespace and a registered unit symbol; invalid text returns a clear diagnostic/error result following the API contract.
- Units from referenced assemblies are available after their module initializers run.
- Composed unit names follow the same canonical formatting used by unit declarations.
- The previously observed backend error for `11<kg>` is explicitly checked with a fixture.
- Registry duplicate or conflicting symbols are reported deterministically.

## Alternatives

Require callers to pass unit types explicitly or hard-code known unit names in the runtime. Registration supports user-defined units without compiler special cases.

## Impact

- Compiler: unit parse symbol and module-initializer emission; backend fix/verification for `11<kg>`.
- Runtime: `Measurement` registry and `Parse` implementation.
- Tests: parsing built-in and referenced assemblies' units, whitespace, invalid input, duplicate symbols and the `11<kg>` fixture.

## Open Questions

- Should `Measurement::Parse` return a typed measurement or an untyped measurement plus unit metadata?
- Which culture and number formatting rules apply?
